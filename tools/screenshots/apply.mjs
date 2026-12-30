import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUTPUT_DIR = path.resolve('output');
const ASSETS_DIR = path.resolve('../../public/assets');
const CATALOG_PATH = path.resolve('catalog.json');

if (!fs.existsSync(CATALOG_PATH)) {
  console.error('Не найден catalog.json');
  process.exit(1);
}
if (!fs.existsSync(ASSETS_DIR)) {
  console.error(`Не найдена папка ассетов вики: ${ASSETS_DIR}`);
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const dryRun = process.argv.includes('--dry-run');

let shotsApplied = 0;
let filesWritten = 0;
const skipped = [];

for (const page of catalog.pages || []) {
  for (const shot of page.shots || []) {
    const srcWebp = path.join(OUTPUT_DIR, `${shot.article}.webp`);
    const srcPng = path.join(OUTPUT_DIR, `${shot.article}.png`);
    const srcPath = fs.existsSync(srcWebp) ? srcWebp : fs.existsSync(srcPng) ? srcPng : null;

    if (!srcPath) {
      skipped.push(shot.article);
      continue;
    }

    const baseTargets = new Set([shot.filename, shot.popupFilename].filter(Boolean));
    const allTargets = new Set();

    for (const fn of baseTargets) {
      allTargets.add(fn);
      // Обновляем также соседний формат (.png/.webp/.jpg), если он существует в public/assets/
      const stem = fn.replace(/\.(webp|png|jpe?g)$/i, '');
      for (const ext of ['.webp', '.png', '.jpg', '.jpeg']) {
        const alt = `${stem}${ext}`;
        if (fs.existsSync(path.join(ASSETS_DIR, alt))) {
          allTargets.add(alt);
        }
      }
    }

    if (allTargets.size === 0) continue;

    if (!dryRun) {
      const srcBuf = fs.readFileSync(srcPath);
      const srcIsWebp = srcPath.toLowerCase().endsWith('.webp');

      for (const fn of allTargets) {
        const dest = path.join(ASSETS_DIR, fn);
        const lower = fn.toLowerCase();
        if (lower.endsWith('.webp') && srcIsWebp) {
          fs.writeFileSync(dest, srcBuf);
        } else if (lower.endsWith('.webp')) {
          await sharp(srcBuf).webp({ quality: 90 }).toFile(dest);
        } else if (lower.endsWith('.png')) {
          await sharp(srcBuf).png({ compressionLevel: 8 }).toFile(dest);
        } else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
          await sharp(srcBuf).jpeg({ quality: 90 }).toFile(dest);
        } else {
          fs.writeFileSync(dest, srcBuf);
        }
        filesWritten += 1;
      }
    } else {
      filesWritten += allTargets.size;
    }

    shotsApplied += 1;
  }
}

console.log(
  `${dryRun ? '[DRY-RUN] ' : ''}Применено скриншотов в public/assets/: ${shotsApplied} артикулов → ${filesWritten} файлов.`
);
if (skipped.length) {
  console.log(`Пропущено (нет в output/): ${skipped.length} — ${skipped.join(', ')}`);
}
