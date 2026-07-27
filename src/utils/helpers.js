import { clsx } from 'clsx';

export function cn(...inputs) {
  return clsx(inputs);
}

export function formatDate(dateString, options = {}) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date);
}

export function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function truncate(str, length = 100) {
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + '...';
}

// The AI (and, in a couple of spots, humans) name languages in natural
// language — "C++", "C#", "Golang" — while every lookup table below keys
// off the short internal codes used by Monaco/devicon ("cpp", "csharp",
// "go"). Route every lookup through this first so "C++".toLowerCase()
// resolves the same icon/color/extension as "cpp" does.
const LANGUAGE_ALIASES = {
  'c++': 'cpp',
  'cplusplus': 'cpp',
  'c#': 'csharp',
  'c sharp': 'csharp',
  'golang': 'go',
  'py': 'python',
  'js': 'javascript',
  'ts': 'typescript',
};

export function normalizeLanguage(language) {
  const lang = language?.toLowerCase().trim();
  if (!lang) return lang;
  return LANGUAGE_ALIASES[lang] || lang;
}

export function getLanguageColor(language) {
  const colors = {
    python: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    javascript: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    typescript: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    java: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    cpp: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    c: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    csharp: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    php: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
    go: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
    ruby: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };
  return colors[normalizeLanguage(language)] || 'bg-dark-100 text-dark-700 dark:bg-dark-700 dark:text-dark-300';
}

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';

const LANGUAGE_ICON_MAP = {
  python: 'python/python-original',
  javascript: 'javascript/javascript-original',
  typescript: 'typescript/typescript-original',
  java: 'java/java-original',
  cpp: 'cplusplus/cplusplus-original',
  c: 'c/c-original',
  csharp: 'csharp/csharp-original',
  php: 'php/php-original',
  go: 'go/go-original',
  ruby: 'ruby/ruby-original',
  rust: 'rust/rust-original',
  swift: 'swift/swift-original',
  kotlin: 'kotlin/kotlin-original',
  html: 'html5/html5-original',
  css: 'css3/css3-original',
};

const FRAMEWORK_ICON_MAP = {
  react: 'react/react-original',
  'react.js': 'react/react-original',
  vue: 'vuejs/vuejs-original',
  'vue.js': 'vuejs/vuejs-original',
  angular: 'angularjs/angularjs-original',
  django: 'django/django-plain',
  flask: 'flask/flask-original',
  express: 'express/express-original',
  'express.js': 'express/express-original',
  next: 'nextjs/nextjs-original',
  'next.js': 'nextjs/nextjs-original',
  nextjs: 'nextjs/nextjs-original',
  laravel: 'laravel/laravel-plain',
  rails: 'rails/rails-plain',
  'ruby on rails': 'rails/rails-plain',
  spring: 'spring/spring-original',
  'spring boot': 'spring/spring-original',
  svelte: 'svelte/svelte-original',
  nestjs: 'nestjs/nestjs-original',
  fastapi: 'fastapi/fastapi-original',
  dotnet: 'dotnetcore/dotnetcore-original',
  '.net': 'dotnetcore/dotnetcore-original',
};

/**
 * Returns a devicon CDN logo URL for the given framework, falling back to the
 * language logo. Returns null when neither is recognized, so callers can fall
 * back to a generic icon.
 */
export function getLanguageIconUrl(language, framework) {
  const fw = framework?.toLowerCase().trim();
  if (fw && FRAMEWORK_ICON_MAP[fw]) {
    return `${DEVICON_BASE}/${FRAMEWORK_ICON_MAP[fw]}.svg`;
  }
  const lang = normalizeLanguage(language);
  if (lang && LANGUAGE_ICON_MAP[lang]) {
    return `${DEVICON_BASE}/${LANGUAGE_ICON_MAP[lang]}.svg`;
  }
  return null;
}

export function getSeverityColor(severity) {
  const colors = {
    low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };
  return colors[severity?.toLowerCase()] || 'bg-dark-100 text-dark-700 dark:bg-dark-700 dark:text-dark-300';
}

export function getComplexityColor(complexity) {
  if (!complexity) return 'bg-dark-100 text-dark-700 dark:bg-dark-700 dark:text-dark-300';
  
  const c = complexity.toUpperCase();
  if (c.includes('O(1)') || c.includes('O(LOG N)')) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
  }
  if (c.includes('O(N)') && !c.includes('N²') && !c.includes('N^2')) {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
  }
  if (c.includes('N LOG N') || c.includes('N*LOG')) {
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
  }
  return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
}

export function detectLanguageFromFilename(filename) {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map = {
    py: 'python',
    js: 'javascript',
    ts: 'typescript',
    java: 'java',
    cpp: 'cpp',
    cc: 'cpp',
    cxx: 'cpp',
    c: 'c',
    cs: 'csharp',
    php: 'php',
    go: 'go',
    rb: 'ruby',
  };
  return map[ext] || ext;
}

export function getFileExtension(language) {
  const map = {
    python: 'py',
    javascript: 'js',
    typescript: 'ts',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    csharp: 'cs',
    php: 'php',
    go: 'go',
    ruby: 'rb',
  };
  return map[normalizeLanguage(language)] || 'txt';
}

export function getMonacoLanguage(language) {
  const map = {
    python: 'python',
    javascript: 'javascript',
    typescript: 'typescript',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    csharp: 'csharp',
    php: 'php',
    go: 'go',
    ruby: 'ruby',
  };
  return map[normalizeLanguage(language)] || 'plaintext';
}

export function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function generateId() {
  return Math.random().toString(36).substring(2, 15);
}