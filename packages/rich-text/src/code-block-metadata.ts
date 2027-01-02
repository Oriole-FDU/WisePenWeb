export interface CodeBlockInfo {
  filename: string | null;
  language: string | null;
  meta: string | null;
  wrap: boolean;
}

export interface CodeLanguageOption {
  label: string;
  value: string;
}

export const CODE_LANGUAGE_OPTIONS: CodeLanguageOption[] = [
  { value: 'text', label: 'text' },
  { value: 'typescript', label: 'TS' },
  { value: 'tsx', label: 'TSX' },
  { value: 'javascript', label: 'JS' },
  { value: 'jsx', label: 'JSX' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'yaml', label: 'YAML' },
  { value: 'diff', label: 'Diff' },
];

const LANGUAGE_ALIASES: Record<string, string> = {
  js: 'javascript',
  md: 'markdown',
  py: 'python',
  sh: 'bash',
  shell: 'bash',
  shellscript: 'bash',
  ts: 'typescript',
  yml: 'yaml',
  zsh: 'bash',
};

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  bash: 'sh',
  css: 'css',
  diff: 'diff',
  html: 'html',
  javascript: 'js',
  json: 'json',
  jsx: 'jsx',
  markdown: 'md',
  python: 'py',
  sql: 'sql',
  text: 'txt',
  tsx: 'tsx',
  typescript: 'ts',
  yaml: 'yml',
};

interface InfoToken {
  raw: string;
  value: string;
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function tokenizeInfoString(input: string): InfoToken[] {
  const tokens: InfoToken[] = [];
  let raw = '';
  let value = '';
  let inQuotes = false;
  let escaped = false;

  function flush() {
    if (!raw) return;
    tokens.push({ raw, value });
    raw = '';
    value = '';
  }

  for (const character of input.trim()) {
    if (escaped) {
      raw += character;
      value += character;
      escaped = false;
      continue;
    }

    if (inQuotes) {
      raw += character;
      if (character === '\\') {
        escaped = true;
      } else if (character === '"') {
        inQuotes = false;
      } else {
        value += character;
      }
      continue;
    }

    if (character === '"') {
      raw += character;
      inQuotes = true;
    } else if (/\s/.test(character)) {
      flush();
    } else {
      raw += character;
      value += character;
    }
  }

  flush();
  return tokens;
}

function escapeInfoValue(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function sanitizeFilename(value: string): string {
  return Array.from(value.trim())
    .map((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || /[\\/:*?"<>|]/.test(character) ? '-' : character;
    })
    .join('')
    .replace(/^\.+/, '')
    .slice(0, 120);
}

export function normalizeCodeLanguage(language: string): string {
  const normalized = language.trim().toLowerCase();
  return LANGUAGE_ALIASES[normalized] ?? normalized;
}

export function getCodeLanguageLabel(language: string): string {
  const normalized = normalizeCodeLanguage(language);
  const option = CODE_LANGUAGE_OPTIONS.find((item) => item.value === normalized);
  if (option) return option.label;
  return language.trim() ? language.trim().toUpperCase() : 'text';
}

export function matchesCodeLanguage(option: CodeLanguageOption, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const aliases = Object.entries(LANGUAGE_ALIASES)
    .filter(([, value]) => value === option.value)
    .map(([alias]) => alias);
  const searchable = [option.value, option.label, ...aliases].join(' ').toLowerCase();

  return normalizedQuery.split(/\s+/).every((term) => searchable.includes(term));
}

export function parseCodeBlockInfo(info: string): CodeBlockInfo {
  const tokens = tokenizeInfoString(info);
  const languageToken = tokens.shift();
  let filename: string | null = null;
  let legacyTitle: string | null = null;
  let wrap = false;
  const unknown: string[] = [];

  for (const token of tokens) {
    if (token.value === 'wrap') {
      wrap = true;
      continue;
    }

    const separator = token.value.indexOf('=');
    if (separator < 0) {
      unknown.push(token.raw);
      continue;
    }

    const key = token.value.slice(0, separator).trim().toLowerCase();
    const value = token.value.slice(separator + 1).trim();
    if (key === 'title') {
      legacyTitle = value || null;
    } else if (key === 'filename') {
      filename = value || null;
    } else {
      unknown.push(token.raw);
    }
  }

  return {
    filename: filename ?? legacyTitle,
    language: languageToken?.value.trim() || null,
    meta: unknown.length > 0 ? unknown.join(' ') : null,
    wrap,
  };
}

export function serializeCodeBlockInfo(attributes: Record<string, unknown>): string {
  const language = cleanString(attributes.language).split(/\s+/)[0];
  const filename = cleanString(attributes.filename);
  const meta = cleanString(attributes.meta);
  const wrap = attributes.wrap === true;
  const hasMetadata = Boolean(filename || wrap || meta);
  const parts: string[] = [];

  if (language) {
    parts.push(language);
  } else if (hasMetadata) {
    parts.push('text');
  }

  if (filename) parts.push(`filename="${escapeInfoValue(filename)}"`);
  if (wrap) parts.push('wrap');
  if (meta) parts.push(meta);

  return parts.join(' ');
}

export function getCodeDownloadFilename(
  language: string | null | undefined,
  filename: string | null | undefined
): string {
  const explicit = sanitizeFilename(cleanString(filename));
  if (explicit) return explicit;

  const normalized = normalizeCodeLanguage(cleanString(language) || 'text');
  const extension = LANGUAGE_EXTENSIONS[normalized] ?? 'txt';
  return `code.${extension}`;
}
