// Checks the built site: every internal link, image, and share image must exist in dist/.
// Run `npm run build` first, then `npm run check:links`.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const base = '/Portfolio/';
const site = 'https://adriennie.github.io';

// Names are compared exactly, because GitHub Pages treats Photo.png and photo.png as different files.
const files = new Set(
	readdirSync(dist, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/').replace(/\/+/g, '/').slice(dist.replaceAll('\\', '/').length)),
);
const pages = [...files].filter((file) => file.endsWith('.html'));
const exists = (path) => files.has(path) || files.has(`${path.replace(/\/$/, '')}/index.html`.replace(/^\//, ''));

const broken = [];
let checked = 0;
for (const page of pages) {
	const html = readFileSync(`${dist}${page}`, 'utf8');
	for (const [, value] of html.matchAll(/\s(?:href|src|poster|content)="([^"]+)"/g)) {
		const url = value.startsWith(site) ? value.slice(site.length) : value;
		if (!url.startsWith('/') || url.startsWith('//')) continue;
		checked += 1;
		const path = decodeURIComponent(url.split(/[?#]/)[0]);
		const inside = path === base.slice(0, -1) || path.startsWith(base);
		if (!inside || !exists(path.slice(base.length))) broken.push(`${page} → ${value}`);
	}
}

if (!pages.length || !checked) {
	console.error('No built pages to check. Run "npm run build" first.');
	process.exit(1);
}
if (broken.length) {
	console.error(`Broken internal links:\n${[...new Set(broken)].join('\n')}`);
	process.exit(1);
}
console.log(`${checked} internal links on ${pages.length} pages work.`);
