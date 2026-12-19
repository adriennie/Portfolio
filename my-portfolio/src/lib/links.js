// Addresses inside the site. German pages live under /de/ with the same names.
const BASE_URL = `${import.meta.env.BASE_URL}/`;
const prefix = (language) => `${BASE_URL}${language === 'de' ? 'de/' : ''}`;

export const homeHref = (section) => `${BASE_URL}${section ? `#${section}` : ''}`;
export const allProjectsHref = (language) => `${prefix(language)}projects`;
export const projectHref = (id, language) => `${prefix(language)}projects/${id}`;
export const postHref = (slug, language) => `${prefix(language)}posts/${slug}`;
