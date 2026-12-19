// Counts the lines of code in each project's GitHub repository and saves them for the site.
// Run `npm run count:lines` after a project changes. It needs git and a connection.
//
// Counted: code files and the code cells of notebooks, tests included.
// Not counted: blank lines, comment lines, data, docs, lock files, installed packages,
// generated demo videos, and copied files (the same content, or a name like "page 2.tsx").
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { projects } from '../src/data/projects/index.js';

const C = { line: '//', block: ['/*', '*/'] };
const HASH = { line: '#' };
const LANGUAGES = {
	py: ['Python', { line: '#', docstring: true }], ipynb: ['Python', { line: '#', docstring: true }],
	rs: ['Rust', C], ts: ['TypeScript', C], tsx: ['TypeScript', C],
	js: ['JavaScript', C], jsx: ['JavaScript', C], mjs: ['JavaScript', C], cjs: ['JavaScript', C],
	css: ['CSS', { block: ['/*', '*/'] }], html: ['HTML', { block: ['<!--', '-->'] }],
	sql: ['SQL', { line: '--', block: ['/*', '*/'] }], sh: ['Shell', HASH], ps1: ['Shell', HASH],
};
const SKIP = /(^|\/)(node_modules|my_env|venv|\.venv|site-packages|dist|build|vendor|brag-output[^/]*|lora_checkpoints|\.expo|\.vscode)\/|\.min\.|\.d\.ts$| \d+\.\w+$/;
const TEST = /(^|\/)(tests?|__tests__|e2e)\/|(^|\/)test_[^/]*$|[._](test|spec)\.[^/]+$/;

function countCode(text, { line, block, docstring }) {
	let count = 0;
	let closing = null; // The sign that ends the comment we are inside.
	for (const raw of text.split('\n')) {
		const code = raw.trim();
		if (!code) continue;
		if (closing) { if (code.includes(closing)) closing = null; continue; }
		if (line && code.startsWith(line)) continue;
		const opening = block && code.startsWith(block[0]) ? block : docstring ? ['"""', "'''"].filter((sign) => code.startsWith(sign)).map((sign) => [sign, sign])[0] : null;
		if (opening) { if (!code.slice(opening[0].length).includes(opening[1])) closing = opening[1]; continue; }
		count += 1;
	}
	return count;
}

// Rust keeps unit tests in the same file, after #[cfg(test)].
const rustTests = (text) => { const at = text.search(/^#\[cfg\(test\)\]\s*\n\s*mod /m); return at < 0 ? '' : text.slice(at); };
const notebookCode = (text) => JSON.parse(text).cells.filter((cell) => cell.cell_type === 'code').map((cell) => [].concat(cell.source).join('')).join('\n');

const folder = mkdtempSync(join(tmpdir(), 'count-lines-'));
const result = {};
try {
	for (const project of projects) {
		const repo = join(folder, project.id);
		execFileSync('git', ['clone', '--quiet', '--depth', '1', project.githubUrl, repo]);
		const files = execFileSync('git', ['-C', repo, 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter(Boolean);
		const seen = new Set();
		const languages = {};
		let tests = 0;
		for (const file of files) {
			const [language, rules] = LANGUAGES[file.split('.').pop().toLowerCase()] ?? [];
			if (!language || SKIP.test(file) || !lstatSync(join(repo, file)).isFile()) continue;
			const source = readFileSync(join(repo, file), 'utf8');
			const hash = createHash('sha1').update(source).digest('hex');
			if (seen.has(hash)) continue;
			seen.add(hash);
			const text = file.endsWith('.ipynb') ? notebookCode(source) : source;
			const lines = countCode(text, rules);
			languages[language] = (languages[language] ?? 0) + lines;
			if (TEST.test(file)) tests += lines;
			else if (language === 'Rust') tests += countCode(rustTests(text), rules);
			if (process.argv.includes('--files')) console.log(`  ${String(lines).padStart(6)} ${file}`);
		}
		const total = Object.values(languages).reduce((sum, lines) => sum + lines, 0);
		result[project.id] = { total, tests, languages: Object.fromEntries(Object.entries(languages).sort((a, b) => b[1] - a[1])) };
		console.log(project.id, JSON.stringify(result[project.id]));
	}
} finally {
	rmSync(folder, { recursive: true, force: true });
}
writeFileSync(new URL('../src/data/lines-of-code.json', import.meta.url), `${JSON.stringify({ counted: new Date().toISOString().slice(0, 10), projects: result }, null, '\t')}\n`);
