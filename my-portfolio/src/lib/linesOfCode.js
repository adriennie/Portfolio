// Lines of code per project. The numbers come from scripts/count-lines.mjs, never by hand.
import data from '../data/lines-of-code.json';

// Everything is ready to print: numbers are formatted for the language, `share` is a percentage.
export function linesOfCode(id, language = 'en') {
  if (!data.projects[id]) throw new Error(`No line count for "${id}". Run: npm run count:lines`);
  const { total, tests, languages } = data.projects[id];
  const format = (value) => value.toLocaleString(language === 'de' ? 'de-DE' : 'en-US');
  return {
    total: format(total),
    tests: tests ? format(tests) : null,
    languages: Object.entries(languages).map(([name, lines]) => ({ name, lines: format(lines), share: (lines / total) * 100 })),
    label: `${format(total)} ${language === 'de' ? 'Zeilen Code' : 'lines of code'}`,
    counted: new Date(data.counted).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
  };
}
