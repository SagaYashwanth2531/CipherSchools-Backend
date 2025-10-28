const SAFE_NAME_REGEX = /[^A-Za-z0-9._-]/g;

export function sanitizeName(name) {
  if (!name) return '';
  const trimmed = name.trim();
  if (trimmed.includes('..') || trimmed.startsWith('/') || trimmed.includes('\\')) {
    throw new Error('Invalid name');
  }
  return trimmed.replace(/\s+/g, '-').replace(SAFE_NAME_REGEX, '');
}

export function buildPath(parentPath, name) {
  const safe = sanitizeName(name);
  if (!parentPath) return safe;
  return `${parentPath}/${safe}`;
}
