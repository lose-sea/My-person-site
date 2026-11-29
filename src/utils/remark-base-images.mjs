/**
 * Remark plugin: prepend Astro's `base` path to root-relative image URLs
 * (e.g. `/images/notes/foo.gif` -> `/My-person-site/images/notes/foo.gif`)
 * so Markdown images work seamlessly under GitHub Pages subpaths.
 */
export function remarkBaseImages(base = '/') {
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;

  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'image' &&
      typeof node.url === 'string' &&
      normalizedBase &&
      normalizedBase !== '' &&
      node.url.startsWith('/') &&
      !node.url.startsWith('//') &&
      !node.url.startsWith(`${normalizedBase}/`)
    ) {
      node.url = `${normalizedBase}${node.url}`;
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  return () => (tree) => {
    visit(tree);
  };
}
