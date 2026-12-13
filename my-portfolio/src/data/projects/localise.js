// Puts a project's German text (de/<id>.js) over its English data. The German file repeats the
// shape of the English one and leaves out whatever stays the same.
import { german } from './de/index.js';

const merge = (base, translation, path) => {
  if (translation === undefined) return base;
  if (Array.isArray(base)) {
    if (translation.length !== base.length) throw new Error(`German text for ${path} has ${translation.length} entries, the English text has ${base.length}.`);
    return base.map((item, index) => merge(item, translation[index], `${path}[${index}]`));
  }
  if (base && typeof base === 'object') {
    const unknown = Object.keys(translation).find((key) => !(key in base));
    if (unknown) throw new Error(`German text for ${path} has "${unknown}", which the English text doesn't.`);
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, merge(value, translation[key], `${path}.${key}`)]));
  }
  return translation;
};

// Table cells that are only a number: 1,089.5 becomes 1.089,5.
const germanNumber = (cell) => (/^[\d.,]+(%|x| s| dB)?$/.test(cell) ? cell.replace(/[.,]/g, (sign) => (sign === ',' ? '.' : ',')) : cell);

export function localiseProject(project, language) {
  if (language !== 'de') return project;
  const merged = merge(project, german[project.id], project.id);
  return {
    ...merged,
    readmeSections: merged.readmeSections?.map((section) => (section.table
      ? { ...section, table: { ...section.table, rows: section.table.rows.map((row) => row.map(germanNumber)) } }
      : section)),
  };
}
