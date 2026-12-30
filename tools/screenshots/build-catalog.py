#!/usr/bin/env python3
"""Generate a clean, self-contained HTML screenshot catalog that mirrors the exact
page -> container -> (single screenshot | slider) structure of Wiki Trivio."""

from __future__ import annotations

import base64
import html as html_lib
import json
import mimetypes
import re
import shutil
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DIR = ROOT / "public"
OUT_DIR = Path(__file__).resolve().parent

RASTER_EXT = {".png", ".webp", ".jpg", ".jpeg", ".gif"}
BG_RE = re.compile(r"background-image\s*:\s*url\(['\"]?([^'\")]+)['\"]?\)", re.I)
ATOM_CSS_RE = re.compile(r"\.(e\d+)\s+\.atom\s*\{([^}]*)\}")
FS_RE = re.compile(r"font-size\s*:\s*(\d+(?:\.\d+)?)px")
FW_RE = re.compile(r"font-weight\s*:\s*(\d+)")
WS_RE = re.compile(r"\s+")
VOID_TAGS = {"img", "br", "hr", "input", "meta", "link", "source", "area", "base", "col", "embed", "param", "track", "wbr"}


def is_raster_asset(url: str) -> bool:
    if not url or not url.startswith("/assets/"):
        return False
    clean = url.split("?")[0].split("#")[0]
    return Path(clean).suffix.lower() in RASTER_EXT


def clean_text(raw: str) -> str:
    txt = html_lib.unescape(raw)
    return WS_RE.sub(" ", txt).strip()


def route_to_slug(route: str) -> str:
    s = route.strip("/")
    if not s:
        return "home"
    return re.sub(r"[^a-z0-9-]+", "-", s.lower()).strip("-")


def ordered_routes(content: dict, nav: dict) -> list[str]:
    seen = set()
    order = []

    def walk(obj):
        if isinstance(obj, dict):
            for k in ("href", "route", "path", "url"):
                v = obj.get(k)
                if isinstance(v, str) and v in content and v not in seen:
                    seen.add(v)
                    order.append(v)
            for v in obj.values():
                walk(v)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)

    walk(nav)
    for route in sorted(content.keys()):
        if route not in seen:
            order.append(route)
    return order


class TreeBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = {"tag": "root", "attrs": {}, "children": [], "text": []}
        self.stack = [self.root]

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        node = {"tag": tag, "attrs": {k: (v or "") for k, v in attrs}, "children": [], "text": []}
        self.stack[-1]["children"].append(node)
        if tag not in VOID_TAGS:
            self.stack.append(node)

    def handle_endtag(self, tag: str):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i]["tag"] == tag:
                self.stack = self.stack[:i]
                break

    def handle_data(self, data: str):
        if data:
            self.stack[-1]["text"].append(data)


def has_class(node: dict, cls_name: str) -> bool:
    return cls_name in node["attrs"].get("class", "").split()


def get_direct_surface_children(group_node: dict) -> list[dict]:
    out = []
    for c in group_node["children"]:
        if has_class(c, "surface"):
            out.extend(c["children"])
        else:
            out.append(c)
    return out


def find_article_flows(node: dict) -> list[dict]:
    res = []
    if has_class(node, "article-flow"):
        res.append(node)
        return res
    for c in node["children"]:
        res.extend(find_article_flows(c))
    return res


def parse_css_styles(css: str) -> dict[str, tuple[float, int]]:
    styles: dict[str, tuple[float, int]] = {}
    for m in ATOM_CSS_RE.finditer(css):
        eid, body = m.group(1), m.group(2)
        if eid in styles:
            continue
        fs_m = FS_RE.search(body)
        fw_m = FW_RE.search(body)
        fs = float(fs_m.group(1)) if fs_m else 16.0
        fw = int(fw_m.group(1)) if fw_m else 400
        styles[eid] = (fs, fw)
    return styles


def resolve_popup_src(popups: dict, href: str) -> str | None:
    if not href or not href.startswith("#") or not isinstance(popups, dict):
        return None
    plist = popups.get(href)
    if not isinstance(plist, list):
        return None
    for p in plist:
        if isinstance(p, dict) and p.get("type") == "image":
            psrc = p.get("src", "")
            if is_raster_asset(psrc):
                return psrc
    return None


def extract_container_media(node: dict, popups: dict) -> list[dict]:
    """Return list of media items inside a single wiki container (either 1 image or slider slides)."""
    items: list[dict] = []

    if "data-slides" in node["attrs"]:
        try:
            slides = json.loads(node["attrs"]["data-slides"])
        except json.JSONDecodeError:
            slides = []
        raster_slides = [
            s for s in slides
            if isinstance(s, dict) and s.get("type") == "image" and is_raster_asset(s.get("src", ""))
        ]
        total = len(raster_slides)
        for idx, slide in enumerate(raster_slides, start=1):
            popup_src = None
            plist = slide.get("popup")
            if isinstance(plist, list):
                for p in plist:
                    if isinstance(p, dict) and is_raster_asset(p.get("src", "")):
                        popup_src = p["src"]
                        break
            items.append({
                "src": slide["src"],
                "popupSrc": popup_src,
                "isSlider": total > 1,
                "slideLabel": f"{idx}/{total}" if total > 1 else "",
            })
        return items  # Do NOT descend into gallery's duplicate preview <img>

    style = node["attrs"].get("style", "")
    if style:
        href = node["attrs"].get("href", "")
        for match in BG_RE.findall(style):
            if is_raster_asset(match):
                items.append({
                    "src": match,
                    "popupSrc": resolve_popup_src(popups, href),
                    "isSlider": False,
                    "slideLabel": "",
                })

    if node["tag"] == "img":
        src = node["attrs"].get("src", "")
        if is_raster_asset(src):
            items.append({
                "src": src,
                "popupSrc": None,
                "isSlider": False,
                "slideLabel": "",
            })

    for c in node["children"]:
        items.extend(extract_container_media(c, popups))
    return items


def collect_text_elements(node: dict, out: list[tuple[str, str]]):
    if has_class(node, "type-text"):
        parts: list[str] = []

        def gather(n: dict):
            parts.extend(n["text"])
            for ch in n["children"]:
                gather(ch)

        gather(node)
        txt = clean_text(" ".join(parts))
        cls_list = node["attrs"].get("class", "").split()
        eid = next((c for c in cls_list if re.fullmatch(r"e\d+", c)), "")
        if txt:
            out.append((eid, txt))
        return
    for c in node["children"]:
        collect_text_elements(c, out)


def extract_container_heading_and_body(node: dict, styles: dict[str, tuple[float, int]], fallback_title: str) -> tuple[str, str]:
    texts: list[tuple[str, str]] = []
    collect_text_elements(node, texts)
    if not texts:
        return fallback_title, ""

    best_idx, (_, heading) = max(
        enumerate(texts),
        key=lambda x: (styles.get(x[1][0], (16.0, 400))[0], styles.get(x[1][0], (16.0, 400))[1], -x[0]),
    )
    body_parts = [t for i, (_, t) in enumerate(texts) if i != best_idx]
    body = " ".join(body_parts).strip()
    if len(body) > 220:
        body = body[:217].rstrip() + "…"
    return heading, body


def main():
    content = json.loads((PUBLIC_DIR / "content.json").read_text(encoding="utf-8"))
    nav = json.loads((PUBLIC_DIR / "navigation.json").read_text(encoding="utf-8"))
    routes = ordered_routes(content, nav)

    images_dir = OUT_DIR / "images"
    images_dir.mkdir(parents=True, exist_ok=True)

    catalog_pages = []
    file_to_articles: dict[str, list[str]] = defaultdict(list)
    used_preview_files: set[str] = set()
    total_shots = 0
    total_containers = 0

    for route in routes:
        data = content[route]
        slug = route_to_slug(route)
        page_title = clean_text(data.get("title") or slug)
        popups = data.get("popups", {})
        styles = parse_css_styles(data.get("css", ""))

        tb = TreeBuilder()
        tb.feed(data.get("html", ""))

        containers = []
        shot_counter = 0

        for flow in find_article_flows(tb.root):
            for child in get_direct_surface_children(flow):
                media_items = extract_container_media(child, popups)
                if not media_items:
                    continue

                heading, body = extract_container_heading_and_body(child, styles, page_title)
                container_shots = []

                for item in media_items:
                    shot_counter += 1
                    article = f"{slug}-{shot_counter:02d}"
                    filename = Path(item["src"]).name
                    popup_src = item.get("popupSrc")
                    popup_filename = Path(popup_src).name if popup_src else None

                    asset_path = PUBLIC_DIR / "assets" / filename
                    copied_path = images_dir / filename
                    if asset_path.exists() and (not copied_path.exists() or copied_path.stat().st_size != asset_path.stat().st_size):
                        shutil.copy2(asset_path, copied_path)

                    if popup_filename and popup_filename != filename:
                        popup_path = PUBLIC_DIR / "assets" / popup_filename
                        if popup_path.exists():
                            popup_copied = images_dir / popup_filename
                            if not popup_copied.exists() or popup_copied.stat().st_size != popup_path.stat().st_size:
                                shutil.copy2(popup_path, popup_copied)

                    used_preview_files.add(filename)

                    shot = {
                        "article": article,
                        "route": route,
                        "pageTitle": page_title,
                        "slug": slug,
                        "order": shot_counter,
                        "containerTitle": heading,
                        "isSlider": item["isSlider"],
                        "slideLabel": item["slideLabel"],
                        "src": item["src"],
                        "popupSrc": popup_src,
                        "popupFilename": popup_filename,
                        "previewSrc": f"images/{filename}",
                        "filename": filename,
                        "exists": copied_path.exists(),
                        "duplicates": [],
                    }
                    file_to_articles[filename].append(article)
                    container_shots.append(shot)
                    total_shots += 1

                containers.append({
                    "id": f"{slug}-c{len(containers) + 1:02d}",
                    "title": heading,
                    "description": body,
                    "isSlider": len(container_shots) > 1,
                    "shots": container_shots,
                })
                total_containers += 1

        catalog_pages.append({
            "route": route,
            "slug": slug,
            "title": page_title,
            "containerCount": len(containers),
            "shotCount": shot_counter,
            "containers": containers,
            # Flat alias for record.mjs compatibility
            "shots": [s for c in containers for s in c["shots"]],
        })

    duplicate_files = sum(1 for articles in file_to_articles.values() if len(articles) > 1)
    for page in catalog_pages:
        for c in page["containers"]:
            for shot in c["shots"]:
                shot["duplicates"] = [a for a in file_to_articles[shot["filename"]] if a != shot["article"]]

    payload = {
        "generatedFrom": "public/content.json",
        "stats": {
            "pages": len(catalog_pages),
            "pagesWithShots": sum(1 for p in catalog_pages if p["shotCount"] > 0),
            "totalContainers": total_containers,
            "totalShots": total_shots,
            "uniqueFiles": len(file_to_articles),
            "duplicateFiles": duplicate_files,
        },
        "pages": catalog_pages,
    }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "catalog.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    embedded_images: dict[str, str] = {}
    for filename in sorted(used_preview_files):
        img_path = images_dir / filename
        if not img_path.exists():
            continue
        mime, _ = mimetypes.guess_type(filename)
        if not mime:
            ext = img_path.suffix.lower()
            mime = {
                ".webp": "image/webp",
                ".png": "image/png",
                ".jpg": "image/jpeg",
                ".jpeg": "image/jpeg",
                ".gif": "image/gif",
            }.get(ext, "application/octet-stream")
        b64 = base64.b64encode(img_path.read_bytes()).decode("ascii")
        embedded_images[filename] = f"data:{mime};base64,{b64}"

    html_content = build_html(payload, embedded_images)
    (OUT_DIR / "catalog.html").write_text(html_content, encoding="utf-8")

    html_mb = round((OUT_DIR / "catalog.html").stat().st_size / (1024 * 1024), 1)
    print(
        f"Done! Pages: {payload['stats']['pagesWithShots']}/{payload['stats']['pages']}, "
        f"containers: {payload['stats']['totalContainers']}, "
        f"shots: {payload['stats']['totalShots']}, "
        f"unique files: {payload['stats']['uniqueFiles']}, "
        f"cross-page dupes: {payload['stats']['duplicateFiles']}, "
        f"catalog.html: {html_mb} MB"
    )


def build_html(payload: dict, embedded_images: dict[str, str]) -> str:
    # Strip flat `shots` alias from embedded HTML payload to keep JS lean
    slim_payload = {
        "stats": payload["stats"],
        "pages": [
            {
                "route": p["route"],
                "slug": p["slug"],
                "title": p["title"],
                "containerCount": p["containerCount"],
                "shotCount": p["shotCount"],
                "containers": p["containers"],
            }
            for p in payload["pages"]
        ],
    }
    data_json = json.dumps(slim_payload, ensure_ascii=False).replace("</", "<\\/")
    images_json = json.dumps(embedded_images, ensure_ascii=False).replace("</", "<\\/")
    return f"""<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Каталог скриншотов — Wiki Trivio</title>
  <style>
    :root {{
      --bg: #f8f9fb;
      --surface: #ffffff;
      --border: #e5e7eb;
      --divider: #d1d5db;
      --text: #111827;
      --muted: #6b7280;
      --accent: #2563eb;
      --accent-soft: #eff6ff;
      --auto-bg: #ecfdf5;
      --auto-tx: #047857;
      --auto-bd: #a7f3d0;
      --skip-bg: #f3f4f6;
      --skip-tx: #374151;
      --skip-bd: #d1d5db;
      --dup-bg: #fff7ed;
      --dup-tx: #c2410c;
      --dup-bd: #fed7aa;
      --notui-bg: #fef2f2;
      --notui-tx: #b91c1c;
      --notui-bd: #fecaca;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{
      margin: 0; padding: 0; width: 100%;
      background: var(--bg); color: var(--text);
      font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }}
    .layout {{
      display: grid;
      grid-template-columns: 244px minmax(0, 1fr);
      min-height: 100vh;
      width: 100%;
    }}
    .sidebar {{
      position: sticky; top: 0; height: 100vh; overflow-y: auto;
      background: var(--surface); border-right: 1px solid var(--border);
      padding: 18px 10px 32px;
    }}
    .brand {{ font-size: 15px; font-weight: 700; padding: 0 10px; }}
    .brand-sub {{ font-size: 12px; color: var(--muted); padding: 2px 10px 14px; }}
    .nav-item {{
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      width: 100%; border: 0; background: transparent; color: #374151; text-align: left;
      padding: 7px 10px; border-radius: 7px; cursor: pointer; font-size: 13px;
    }}
    .nav-item:hover {{ background: #f3f4f6; }}
    .nav-item.active {{ background: var(--accent-soft); color: var(--accent); font-weight: 600; }}
    .nav-count {{ font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }}
    .nav-item.active .nav-count {{ color: var(--accent); }}

    .main {{
      width: 100%;
      min-width: 0;
      padding: 0 28px 64px;
    }}
    .topbar {{
      position: sticky; top: 0; z-index: 20;
      background: rgba(248, 249, 251, .95); backdrop-filter: blur(8px);
      padding: 14px 0;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
      display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
    }}
    .summary-line {{
      font-size: 12px; color: var(--muted); margin-right: auto;
      font-variant-numeric: tabular-nums;
    }}
    .search {{
      width: 280px; max-width: 100%;
      padding: 8px 12px;
      border: 1px solid var(--border); border-radius: 8px;
      background: var(--surface); color: var(--text); font-size: 13px; outline: none;
    }}
    .search:focus {{ border-color: var(--accent); box-shadow: 0 0 0 3px rgba(37, 99, 235, .1); }}
    select, .btn {{
      padding: 8px 12px;
      border: 1px solid var(--border); border-radius: 8px;
      background: var(--surface); color: var(--text); font-size: 13px; cursor: pointer;
    }}
    .btn:hover {{ background: #f3f4f6; }}

    .page-block {{ margin-bottom: 48px; }}
    .page-header {{
      display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
      margin: 0 0 20px;
      padding-bottom: 8px;
      border-bottom: 2px solid var(--text);
    }}
    .page-title {{ font-size: 20px; font-weight: 700; margin: 0; letter-spacing: -0.01em; }}
    .page-meta {{ font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }}

    .wiki-container {{
      padding: 22px 0;
      border-top: 1px solid var(--divider);
    }}
    .wiki-container.first {{
      padding-top: 0;
      border-top: 0;
    }}
    .container-head {{
      margin: 0 0 14px;
    }}
    .container-title {{
      font-size: 15px; font-weight: 600; color: var(--text); margin: 0;
    }}
    .container-desc {{
      font-size: 12px; color: var(--muted); margin: 4px 0 0; max-width: 960px;
    }}

    .shots-row {{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 14px;
    }}
    .card {{
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: border-color .12s ease;
    }}
    .card:hover {{ border-color: #cbd5e1; }}
    .card[data-status="auto"] {{ border-color: var(--auto-bd); }}
    .card[data-status="skip"] {{ opacity: .62; }}
    .card[data-status="dup"] {{ border-color: var(--dup-bd); }}
    .card[data-status="notui"] {{ opacity: .58; border-color: var(--notui-bd); }}

    .thumb-wrap {{
      background: #f3f4f6;
      aspect-ratio: 16 / 10;
      display: flex; align-items: center; justify-content: center;
      overflow: hidden; cursor: zoom-in; position: relative;
      border-bottom: 1px solid var(--border);
    }}
    .thumb-wrap img {{
      width: 100%; height: 100%; object-fit: contain; display: block;
    }}
    .slide-pill {{
      position: absolute; top: 8px; right: 8px;
      font-size: 11px; font-weight: 600;
      padding: 2px 7px; border-radius: 99px;
      background: rgba(17, 24, 39, .72); color: #fff;
      font-variant-numeric: tabular-nums;
    }}

    .card-body {{
      padding: 10px 12px 11px;
      display: flex; flex-direction: column; gap: 8px;
    }}
    .article-row {{
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }}
    .article-id {{
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px; font-weight: 600; color: var(--text); user-select: all;
    }}
    .copy-btn {{
      border: 1px solid var(--border); background: transparent; color: #374151;
      border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer;
    }}
    .copy-btn:hover {{ background: #f3f4f6; }}
    .copy-btn.copied {{ background: var(--auto-bg); color: var(--auto-tx); border-color: var(--auto-bd); }}

    .dup-note {{ font-size: 11px; color: var(--dup-tx); }}
    .status-group {{ display: flex; gap: 4px; }}
    .st-btn {{
      flex: 1; font-size: 11px; padding: 4px 0; border-radius: 6px;
      border: 1px solid transparent; background: #f3f4f6; color: #4b5563; cursor: pointer;
    }}
    .st-btn:hover {{ background: #e5e7eb; }}
    .st-btn.active[data-st="auto"] {{ background: var(--auto-bg); color: var(--auto-tx); border-color: var(--auto-bd); font-weight: 600; }}
    .st-btn.active[data-st="skip"] {{ background: var(--skip-bg); color: var(--skip-tx); border-color: var(--skip-bd); font-weight: 600; }}
    .st-btn.active[data-st="dup"] {{ background: var(--dup-bg); color: var(--dup-tx); border-color: var(--dup-bd); font-weight: 600; }}
    .st-btn.active[data-st="notui"] {{ background: var(--notui-bg); color: var(--notui-tx); border-color: var(--notui-bd); font-weight: 600; }}

    .empty {{
      background: var(--surface); border: 1px dashed var(--border); border-radius: 10px;
      padding: 40px; text-align: center; color: var(--muted);
    }}

    .modal {{
      position: fixed; inset: 0; background: rgba(17, 24, 39, .82); z-index: 100;
      display: none; align-items: center; justify-content: center; padding: 24px;
    }}
    .modal.open {{ display: flex; }}
    .modal-box {{
      background: #fff; border-radius: 12px; max-width: 96vw; max-height: 94vh;
      display: flex; flex-direction: column; overflow: hidden;
    }}
    .modal-head {{
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 12px 16px; border-bottom: 1px solid var(--border);
    }}
    .modal-meta {{ font-size: 12px; color: var(--muted); margin-left: 10px; }}
    .modal-img-wrap {{ overflow: auto; background: #f3f4f6; padding: 12px; text-align: center; }}
    .modal-img-wrap img {{ max-width: 90vw; max-height: 80vh; object-fit: contain; }}

    .toast {{
      position: fixed; bottom: 20px; right: 20px; z-index: 120;
      background: #111827; color: #fff; padding: 8px 14px; border-radius: 8px; font-size: 12px;
      opacity: 0; transform: translateY(6px); transition: all .15s ease; pointer-events: none;
    }}
    .toast.show {{ opacity: 1; transform: translateY(0); }}

    @media (max-width: 900px) {{
      .layout {{ grid-template-columns: 1fr; }}
      .sidebar {{ position: relative; height: auto; border-right: 0; border-bottom: 1px solid var(--border); }}
      .main {{ padding: 0 14px 48px; }}
      .search {{ width: 100%; }}
    }}
  </style>
</head>
<body>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">Wiki Trivio</div>
      <div class="brand-sub">Каталог скриншотов</div>
      <div id="sidebar-nav"></div>
    </aside>

    <main class="main">
      <div class="topbar">
        <div class="summary-line" id="summary-line"></div>
        <input id="search" class="search" type="search" placeholder="Поиск по артикулу или блоку..." />
        <select id="status-filter">
          <option value="all">Все статусы</option>
          <option value="unset">Без статуса</option>
          <option value="auto">Авто</option>
          <option value="skip">Пропуск</option>
          <option value="dup">Дубль</option>
          <option value="notui">Не UI</option>
        </select>
        <button class="btn" id="btn-export-auto">Экспорт JSON</button>
      </div>
      <div id="content"></div>
    </main>
  </div>

  <div class="modal" id="modal">
    <div class="modal-box">
      <div class="modal-head">
        <div>
          <span class="article-id" id="modal-article"></span>
          <span class="modal-meta" id="modal-caption"></span>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn" id="modal-copy">Копировать</button>
          <button class="btn" id="modal-close">Закрыть</button>
        </div>
      </div>
      <div class="modal-img-wrap">
        <img id="modal-img" src="" alt="" />
      </div>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    const DATA = {data_json};
    const IMAGES = {images_json};
    function getImgSrc(shot) {{
      return IMAGES[shot.filename] || shot.previewSrc;
    }}
    const STORAGE_KEY = 'wiki-trivio-screenshot-triage-v3';
    let triage = {{}};
    try {{ triage = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{{}}'); }} catch {{ triage = {{}}; }}

    const state = {{
      page: 'all',
      query: '',
      status: 'all',
      modalArticle: '',
    }};

    const STATUS_LABELS = {{
      auto: 'Авто',
      skip: 'Пропуск',
      dup: 'Дубль',
      notui: 'Не UI',
    }};

    function escapeHtml(s) {{
      return String(s || '').replace(/[&<>"']/g, c => ({{ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }}[c]));
    }}

    function saveTriage() {{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(triage));
      renderSummary();
    }}

    function showToast(msg) {{
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
    }}

    function copyText(text, btn) {{
      navigator.clipboard?.writeText(text).then(() => {{
        showToast('Скопировано: ' + text);
        if (btn) {{
          const old = btn.textContent;
          btn.textContent = '✓';
          btn.classList.add('copied');
          setTimeout(() => {{ btn.textContent = old; btn.classList.remove('copied'); }}, 1000);
        }}
      }}).catch(() => prompt('Скопируйте артикул:', text));
    }}

    function allShots() {{
      return DATA.pages.flatMap(p => p.containers.flatMap(c => c.shots));
    }}

    function renderSummary() {{
      const autoCount = allShots().filter(s => triage[s.article] === 'auto').length;
      document.getElementById('summary-line').textContent =
        `${{DATA.stats.pagesWithShots}} стр. · ${{DATA.stats.totalContainers}} блоков · ${{DATA.stats.totalShots}} скриншотов · авто: ${{autoCount}}`;
    }}

    function renderSidebar() {{
      const nav = document.getElementById('sidebar-nav');
      let html = `<button class="nav-item ${{state.page === 'all' ? 'active' : ''}}" data-page="all">
        <span>Все страницы</span><span class="nav-count">${{DATA.stats.totalShots}}</span>
      </button>`;
      for (const p of DATA.pages) {{
        if (p.shotCount === 0) continue;
        html += `<button class="nav-item ${{state.page === p.slug ? 'active' : ''}}" data-page="${{p.slug}}">
          <span>${{escapeHtml(p.title)}}</span><span class="nav-count">${{p.shotCount}}</span>
        </button>`;
      }}
      nav.innerHTML = html;
      nav.querySelectorAll('.nav-item').forEach(btn => {{
        btn.addEventListener('click', () => {{
          state.page = btn.dataset.page;
          renderSidebar();
          renderContent();
          window.scrollTo({{ top: 0, behavior: 'smooth' }});
        }});
      }});
    }}

    function matchesShot(shot, container) {{
      if (state.page !== 'all' && shot.slug !== state.page) return false;
      const st = triage[shot.article] || 'unset';
      if (state.status !== 'all' && st !== state.status) return false;
      if (state.query) {{
        const q = state.query.toLowerCase();
        const hay = `${{shot.article}} ${{shot.pageTitle}} ${{container.title}} ${{container.description}} ${{shot.filename}}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }}
      return true;
    }}

    function renderContent() {{
      const root = document.getElementById('content');
      let html = '';
      let shownTotal = 0;

      for (const page of DATA.pages) {{
        const matchedContainers = [];
        for (const c of page.containers) {{
          const shots = c.shots.filter(s => matchesShot(s, c));
          if (shots.length) matchedContainers.push({{ container: c, shots }});
        }}
        if (!matchedContainers.length) continue;

        const pageShownShots = matchedContainers.reduce((acc, x) => acc + x.shots.length, 0);
        shownTotal += pageShownShots;

        html += `<section class="page-block">
          <div class="page-header">
            <h2 class="page-title">${{escapeHtml(page.title)}}</h2>
            <span class="page-meta">${{matchedContainers.length}} бл. · ${{pageShownShots}} скр.</span>
          </div>`;

        matchedContainers.forEach(({{ container, shots }}, idx) => {{
          const descHtml = container.description
            ? `<p class="container-desc">${{escapeHtml(container.description)}}</p>`
            : '';
          html += `<div class="wiki-container ${{idx === 0 ? 'first' : ''}}">
            <div class="container-head">
              <h3 class="container-title">${{escapeHtml(container.title)}}</h3>
              ${{descHtml}}
            </div>
            <div class="shots-row">`;

          for (const s of shots) {{
            const st = triage[s.article] || '';
            const slidePill = s.slideLabel ? `<span class="slide-pill">${{escapeHtml(s.slideLabel)}}</span>` : '';
            const dupHtml = s.duplicates.length
              ? `<div class="dup-note">Также в: ${{s.duplicates.map(escapeHtml).join(', ')}}</div>`
              : '';
            const btns = Object.entries(STATUS_LABELS).map(([k, label]) =>
              `<button class="st-btn ${{st === k ? 'active' : ''}}" data-article="${{s.article}}" data-st="${{k}}">${{label}}</button>`
            ).join('');

            html += `<article class="card" data-article="${{s.article}}" data-status="${{st}}">
              <div class="thumb-wrap" data-zoom="${{s.article}}">
                <img loading="lazy" src="${{getImgSrc(s)}}" alt="${{escapeHtml(s.article)}}" />
                ${{slidePill}}
              </div>
              <div class="card-body">
                <div class="article-row">
                  <span class="article-id">${{escapeHtml(s.article)}}</span>
                  <button class="copy-btn" data-copy="${{s.article}}">Копировать</button>
                </div>
                ${{dupHtml}}
                <div class="status-group">${{btns}}</div>
              </div>
            </article>`;
          }}
          html += `</div></div>`;
        }});
        html += `</section>`;
      }}

      root.innerHTML = shownTotal ? html : '<div class="empty">Ничего не найдено</div>';

      root.querySelectorAll('[data-copy]').forEach(btn => {{
        btn.addEventListener('click', () => copyText(btn.dataset.copy, btn));
      }});
      root.querySelectorAll('[data-st]').forEach(btn => {{
        btn.addEventListener('click', () => {{
          const art = btn.dataset.article;
          const st = btn.dataset.st;
          if (triage[art] === st) delete triage[art];
          else triage[art] = st;
          saveTriage();
          const card = btn.closest('.card');
          card.dataset.status = triage[art] || '';
          card.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('active', b.dataset.st === triage[art]));
        }});
      }});
      root.querySelectorAll('[data-zoom]').forEach(el => {{
        el.addEventListener('click', () => openModal(el.dataset.zoom));
      }});
    }}

    function findShot(article) {{
      for (const p of DATA.pages) {{
        for (const c of p.containers) {{
          for (const s of c.shots) if (s.article === article) return s;
        }}
      }}
      return null;
    }}

    function openModal(article) {{
      const s = findShot(article);
      if (!s) return;
      state.modalArticle = article;
      document.getElementById('modal-article').textContent = s.article;
      document.getElementById('modal-caption').textContent = `${{s.pageTitle}} · ${{s.containerTitle}}`;
      document.getElementById('modal-img').src = getImgSrc(s);
      document.getElementById('modal').classList.add('open');
    }}

    function closeModal() {{
      document.getElementById('modal').classList.remove('open');
    }}

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-copy').addEventListener('click', (e) => copyText(state.modalArticle, e.target));
    document.getElementById('modal').addEventListener('click', (e) => {{ if (e.target.id === 'modal') closeModal(); }});
    document.addEventListener('keydown', (e) => {{ if (e.key === 'Escape') closeModal(); }});

    document.getElementById('search').addEventListener('input', (e) => {{
      state.query = e.target.value.trim();
      renderContent();
    }});
    document.getElementById('status-filter').addEventListener('change', (e) => {{
      state.status = e.target.value;
      renderContent();
    }});
    document.getElementById('btn-export-auto').addEventListener('click', () => {{
      const exportData = {{
        exportedAt: new Date().toISOString(),
        triage,
        autoArticles: Object.entries(triage).filter(([, v]) => v === 'auto').map(([k]) => k).sort(),
      }};
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {{ type: 'application/json' }});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'triage.json';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Скачан triage.json');
    }});

    renderSummary();
    renderSidebar();
    renderContent();
  </script>
</body>
</html>
"""


if __name__ == "__main__":
    main()
