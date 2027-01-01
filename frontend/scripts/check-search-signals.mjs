/** Starts the standalone build and checks redirects, Link header, hreflang and the main heading. */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = 3137;
const base = `http://127.0.0.1:${port}`;
// The address compiled into the build, not the shell's: a worker may carry a local value.
const sitemapFile = path.join(root, '.next/server/app/sitemap.xml.body');
const origin = new URL(/<loc>([^<]+)<\/loc>/.exec(readFileSync(sitemapFile, 'utf8'))[1]).origin;
const api = `${origin}/api`;
const server = spawn('node', ['server.js'], {
  cwd: path.join(root, '.next/standalone/kompozit/frontend'),
  env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1', BACKEND_INTERNAL_URL: api.replace(/\/api$/, '') },
  stdio: ['ignore', 'inherit', 'inherit'],
});
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ` ${detail}`}`);
  if (!ok) failures.push(name);
};
const get = (url, headers = {}) => fetch(base + url, { redirect: 'manual', headers });
const samples = { tr: '/tr/products/kompozit-tabut', en: '/en/products/composite-coffin' };

try {
  for (let attempt = 0; ; attempt += 1) {
    if (await get('/robots.txt').then(r => r.ok, () => false)) break;
    if (attempt > 40) throw new Error('server did not start');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  for (const headers of [{}, { 'accept-language': 'en' }, { cookie: 'NEXT_LOCALE=en' }]) {
    const label = JSON.stringify(headers);
    for (const page of ['/products/kompozit-tabut', '/gallery/moe-kompozit-urun-galerisi', '/about']) {
      const response = await get(`${page}?utm_source=x`, headers);
      const target = new URL(response.headers.get('location') || '/', base);
      check(`${page} ${label}`, response.status === 308 && target.pathname === `/tr${page}` && target.search === '?utm_source=x',
        `${response.status} ${response.headers.get('location')}`);
    }
  }
  check('root stays temporary', (await get('/')).status === 307);
  check('unknown page is 404', (await get('/tr/olmayan-sayfa')).status === 404);
  check('unknown root file is 404', (await get('/olmayan-dosya.txt')).status === 404);
  const llms = await (await get('/llms.txt')).text();
  check('llms.txt lists product pages', Object.values(samples).every(url => llms.includes(`(${origin}${url})`)));
  for (const [locale, url] of Object.entries(samples)) {
    const response = await get(url);
    const html = await response.text();
    const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map(m => [m[1], m[2]]));
    check(`${url} opens`, response.status === 200, String(response.status));
    check(`${url} sends no guessed hreflang header`, !/hreflang/i.test(response.headers.get('link') || ''));
    check(`${url} has one h1`, (html.match(/<h1[\s>]/g) || []).length === 1);
    check(`${url} canonical`, html.includes(`<link rel="canonical" href="${origin}${url}"`), (html.match(/<link rel="canonical"[^>]*>/) || ['missing'])[0]);
    check(`${url} alternates`, alternates.tr === origin + samples.tr && alternates.en === origin + samples.en && alternates['x-default'] === origin + samples.tr, JSON.stringify(alternates));
    check(`${url} lang`, html.includes(`<html lang="${locale}"`));
  }
  const sitemap = await (await get('/sitemap.xml')).text();
  const pages = (sitemap.match(/<url>/g) || []).length;
  check('every sitemap page has x-default', pages > 50 && (sitemap.match(/hreflang="x-default"/g) || []).length === pages, String(pages));
} finally {
  server.kill();
}
if (failures.length) process.exit(1);
