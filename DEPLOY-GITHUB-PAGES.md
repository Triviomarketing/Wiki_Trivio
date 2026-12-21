# Публикация Wiki Trivio на GitHub Pages и подключение домена

Проект **Wiki Trivio** полностью подготовлен для публикации на **GitHub Pages** — он автоматически работает:
- на адресе вида `https://<username>.github.io/<repo>/` (подпапка);
- на своём домене или поддомене (например, `https://wiki.trivio.ru/`);
- локально через `node server.mjs` (`http://localhost:4173`).

Что уже добавлено в проект:
- [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) — автоматический деплой папки `public/` в GitHub Pages с подстановкой `base_path` (подпапка или корень домена).
- [`public/404.html`](public/404.html) + скрипт восстановления URL в [`public/index.html`](public/index.html) — прямые ссылки и обновление страницы (`F5`) на всех 32 разделах работают без ошибки 404.
- [`public/.nojekyll`](public/.nojekyll) — отключает обработку Jekyll на GitHub Pages.
- [`public/fonts.css`](public/fonts.css) — относительные пути к шрифтам `TT Neoris`.
- [`public/app.js`](public/app.js) — поддержка `base_path` через `<meta name="app-base">`.

> **Важно при пересборке из архива:** `scripts/build.py` пересоздаёт `public/fonts.css` с корневыми путями `/assets/...`. Если будете запускать `build.py` снова, после него верните относительные пути `./assets/...` в `public/fonts.css` (или обновите шаблон в `scripts/build.py`).

---

## Шаг 1. Запушить проект на GitHub

1. Создайте **новый пустой репозиторий** на GitHub (например, `wiki-trivio`).
   - Для бесплатного GitHub Pages репозиторий должен быть **Public** (приватный доступен только на платных тарифах GitHub Pro/Team/Enterprise).
   - Не добавляйте README / `.gitignore` при создании — они уже есть в проекте.

2. В терминале перейдите в папку проекта и отправьте файлы в ветку `main`:

```bash
cd "/Users/artem/Documents/ChatGPT/Wiki Trivio"

git branch -M main
git add .
git commit -m "Prepare Wiki Trivio for GitHub Pages"
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

> Если `git remote origin` уже настроен, замените `git remote add origin ...` на `git remote set-url origin ...`.
> Замените `<USERNAME>` и `<REPO>` на ваш логин/организацию и имя репозитория.

---

## Шаг 2. Включить GitHub Pages

1. Откройте репозиторий на GitHub → вкладка **Settings**.
2. В левом меню выберите **Pages**.
3. В блоке **Build and deployment** → **Source** выберите **GitHub Actions**.
4. Перейдите во вкладку **Actions** и дождитесь завершения workflow **Deploy to GitHub Pages** (обычно 30–60 секунд).
   - Если он не запустился автоматически после выбора источника, откройте его и нажмите **Run workflow** (ветка `main`).
5. После зелёной галочки сайт откроется по адресу `https://<USERNAME>.github.io/<REPO>/`.

В дальнейшем при каждом `git push` в ветку `main` сайт будет обновляться автоматически.

---

## Шаг 3. Подключить свой домен (или поддомен)

Ниже два сценария — выберите нужный.

### Вариант А. Поддомен (рекомендуется), например `wiki.trivio.ru`

1. **В панели управления DNS вашего регистратора домена** (Reg.ru, Timeweb, Beget, Cloudflare и др.) добавьте запись:

| Тип | Имя / Host | Значение / Target | TTL |
| --- | --- | --- | --- |
| `CNAME` | `wiki` | `<USERNAME>.github.io.` | `300` (или Auto) |

> Для **Cloudflare DNS** на время первичной проверки и выпуска SSL лучше поставить режим **DNS only** (серое облако). После выпуска сертификата можно оставить так или включить проксирование.

2. **В настройках GitHub:**
   - Откройте **Settings → Pages → Custom domain**.
   - Введите полный адрес поддомена: `wiki.trivio.ru` (без `https://` и без слэша в конце).
   - Нажмите **Save**.
   - Дождитесь успешной проверки DNS (появится зелёная надпись `DNS check successful`).
   - Поставьте галочку **Enforce HTTPS** (если кнопка пока неактивна — подождите 5–20 минут, пока выпустится бесплатный сертификат Let's Encrypt).

### Вариант Б. Основной домен (apex domain), например `trivio-wiki.ru`

1. **В панели DNS** добавьте 4 `A`-записи для `@` (корневого домена) на официальные IP GitHub Pages:

| Тип | Имя / Host | Значение |
| --- | --- | --- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |

*(Опционально для IPv6 — `AAAA`-записи `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.)*

2. *(Опционально для `www`)* Добавьте запись:

| Тип | Имя / Host | Значение |
| --- | --- | --- |
| `CNAME` | `www` | `<USERNAME>.github.io.` |

3. В **Settings → Pages → Custom domain** укажите `trivio-wiki.ru` → **Save** → после проверки DNS включите **Enforce HTTPS**.

---

## Шаг 4. Перезапустить деплой после подключения домена

Когда вы добавляете `Custom domain`, базовый путь сайта меняется с `/<REPO>/` на `/`.

1. Перейдите в репозиторий → вкладка **Actions**.
2. Откройте workflow **Deploy to GitHub Pages** → нажмите **Run workflow** (ветка `main`).
3. Workflow автоматически пересоберёт артефакт с корневым путём `/` и `pathSegmentsToKeep = 0` в `404.html`.

После этого проверьте:
- главную страницу: `https://<ваш-домен>/`;
- прямой переход на внутреннюю страницу: `https://<ваш-домен>/dashboard` и `https://<ваш-домен>/flights`;
- обновление страницы (`F5`) на любой внутренней странице;
- загрузку шрифтов TT Neoris, картинок, галерей и попапов.

---

## Проверка DNS и частые вопросы

Проверить, что DNS-записи уже обновились (в терминале macOS):

```bash
# Для поддомена
dig +short CNAME wiki.trivio.ru

# Для основного домена
dig +short A trivio-wiki.ru
```

- **Сколько обновляется DNS:** обычно от 5–15 минут до нескольких часов (редко до 24 часов).
- **Если видите 404 при открытии `/dashboard`:** проверьте, что в репозитории включён **GitHub Actions** (а не Deploy from a branch), и перезапустите workflow **Deploy to GitHub Pages**.
- **Если `Enforce HTTPS` не включается:** убедитесь, что DNS-записи не содержат лишних `A`/`AAAA`/`CNAME` записей на старый хостинг, и подождите до 1 часа после зелёного `DNS check successful`.
- **Если нужно подтвердить домен в GitHub** (защита от захвата): GitHub подскажет добавить `TXT`-запись в **Settings → Pages** / настройках профиля или организации.
- **Файлы в репозитории остаются в целости:** локальный `CNAME` в папку `public/` добавлять не нужно — GitHub Pages сам хранит настройку `Custom domain` и автоматически подставляет `base_path` при каждом деплое.
