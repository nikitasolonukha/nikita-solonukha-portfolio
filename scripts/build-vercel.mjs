import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, checkRequisites, applyExtras } from './site-extras.mjs';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = path.resolve(root, 'dist');
if (output !== path.join(root, 'dist') || !output.startsWith(root + path.sep)) {
  throw new Error('Unsafe output path');
}

const config = loadConfig(root);
// Прод без реквизитов не собираем: политика конфиденциальности была бы неполной.
checkRequisites(config, process.env.VERCEL_ENV === 'production' || process.env.REQUIRE_REQUISITES === '1');

await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output, { recursive: true });

const copyTree = async (source, destination, exclude = new Set()) => {
  await fs.mkdir(destination, { recursive: true });
  for (const entry of await fs.readdir(source, { withFileTypes: true })) {
    if (exclude.has(entry.name)) continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) await copyTree(from, to, exclude);
    else if (entry.isFile()) await fs.copyFile(from, to);
  }
};

// Публичные страницы из site/ лежат в корне сайта: solonflowai.ru/work, /about, /case-ppbot.
// Относительные ссылки вида ../projects/... из корня ведут туда же, поэтому разметку не трогаем.
// Старые адреса /site/*.html перенаправляются на новые в vercel.json (301).
await copyTree(path.join(root, 'site'), output, new Set(['qa']));
await copyTree(path.join(root, 'review'), path.join(output, 'review'));
await copyTree(path.join(root, 'portfolio'), path.join(output, 'portfolio'));
await fs.copyFile(path.join(root, 'robots.txt'), path.join(output, 'robots.txt'));
await fs.copyFile(path.join(root, 'sitemap.xml'), path.join(output, 'sitemap.xml'));

const textExtensions = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt']);
const oldOrigin = 'https://nikitasolonukha.github.io/nikita-solonukha-portfolio';
const vercelOrigin = 'https://nikita-solonukha-portfolio.vercel.app';
const siteOrigin = 'https://solonflowai.ru';
const assetVersion = '20261230-services';
const versionedAssets = /\b(styles\.css|editorial\.css|motion\.css|app\.js|motion\.js|public-final\.css)(?:\?v=[^"'#\s<>]*)?/g;
const referencedProjects = new Set();

// Чистые адреса: убираем /site/ и .html из ссылок, канонических адресов и sitemap.
// Сервер отдаёт /work из work.html (cleanUrls в vercel.json, try_files в nginx).
const cleanUrl = url => {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith(siteOrigin)) return null;
  if (/(^|\/)index$/.test(url)) return url.replace(/index$/, '') || './';
  return url;
};
const stripHtml = (source, pattern) => source.replace(pattern, (match, prefix, url) => {
  const cleaned = cleanUrl(url);
  return cleaned === null ? match : prefix + cleaned;
});
const cleanLinks = (source, filename) => {
  source = source.replaceAll(`${siteOrigin}/site/`, `${siteOrigin}/`)
    .replaceAll('../site/', '../')
    .replace(/(["'(`])\/site\//g, '$1/');
  if (filename.endsWith('.html')) {
    return stripHtml(source, /(\b(?:href|content)=")([^"\s#?]*?)\.html(?=[#?"])/g);
  }
  if (filename.endsWith('.json')) return stripHtml(source, /(")([^"\s#?]*?)\.html(?=[#?"])/g);
  if (filename.endsWith('.xml')) return stripHtml(source, /(<loc>)([^<\s]*?)\.html(?=<\/loc>)/g);
  if (filename.endsWith('.js')) {
    return stripHtml(source, /()([A-Za-z0-9_\/.-]+)\.html(?=['"`#?])/g).replace(/\}\.html`/g, '}`');
  }
  return source;
};
// Чистим только свои страницы: корень, review/*.html и data.json.
// Готовые сборки внутри review/<папка>/ (Next.js-демо и т.п.) не трогаем.
const ownsLinks = filename => {
  const parts = path.relative(output, filename).split(path.sep);
  if (parts.length === 1) return /\.(html|js|xml)$/.test(filename);
  if (parts.length === 2 && parts[0] === 'review') return filename.endsWith('.html');
  return parts.join('/') === 'portfolio/data.json';
};

const scan = async directory => {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) { await scan(filename); continue; }
    if (!entry.isFile() || !textExtensions.has(path.extname(entry.name).toLowerCase())) continue;
    if (entry.name.endsWith('.json') && filename !== path.join(output, 'portfolio', 'data.json')) continue;
    const original = await fs.readFile(filename, 'utf8');
    let source = original.replaceAll(oldOrigin, siteOrigin).replaceAll(vercelOrigin, siteOrigin);
    if (ownsLinks(filename) && filename.endsWith('.html')) {
      source = applyExtras(source, path.relative(output, filename).split(path.sep).join('/'), config);
    }
    if (ownsLinks(filename)) source = cleanLinks(source, filename);
    if (filename.endsWith('.html')) {
      source = source.replace(versionedAssets, (_, asset) => `${asset}?v=${assetVersion}`);
    }
    if (source !== original) await fs.writeFile(filename, source);
    for (const match of source.matchAll(/projects\/[\p{L}\p{N}_./% -]+/gu)) {
      const relative = decodeURIComponent(match[0].split(/[?#]/, 1)[0].trimEnd());
      if (!relative.startsWith('projects/') || relative.includes('..')) continue;
      referencedProjects.add(relative);
    }
  }
};
await scan(output);

let bytes = 0;
const missing = [];
for (const relative of referencedProjects) {
  const from = path.join(root, relative);
  const to = path.join(output, relative);
  try {
    const stat = await fs.stat(from);
    if (stat.isDirectory()) {
      await copyTree(from, to);
      continue;
    }
    if (!stat.isFile()) continue;
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.copyFile(from, to);
    bytes += stat.size;
  } catch (error) {
    if (error.code === 'ENOENT') missing.push(relative);
    else throw error;
  }
}
if (missing.length) console.warn(`Skipped ${missing.length} stale or templated references: ${missing.join(', ')}`);
console.log(`Vercel export: ${referencedProjects.size} project files, ${(bytes / 1024 / 1024).toFixed(1)} MiB`);
