import { describe, it, expect } from 'vitest';
import {
  detectLanguageFromFilename,
  getMonacoLanguage,
  getLanguageColor,
  getComplexityColor,
  getSeverityColor,
  getLanguageIconUrl,
  getFileExtension,
  normalizeLanguage,
  truncate,
  cn,
} from './helpers';

// Covers report Table 6.1 "Upload" test case: uploading test.py must be
// detected as Python.
describe('detectLanguageFromFilename', () => {
  it('detects Python from a .py extension', () => {
    expect(detectLanguageFromFilename('test.py')).toBe('python');
  });

  it('detects JavaScript, TypeScript, Java, C++ and C# from their extensions', () => {
    expect(detectLanguageFromFilename('index.js')).toBe('javascript');
    expect(detectLanguageFromFilename('app.ts')).toBe('typescript');
    expect(detectLanguageFromFilename('Main.java')).toBe('java');
    expect(detectLanguageFromFilename('vector.cpp')).toBe('cpp');
    expect(detectLanguageFromFilename('Program.cs')).toBe('csharp');
  });

  it('falls back to the raw extension for unknown file types', () => {
    expect(detectLanguageFromFilename('notes.txt')).toBe('txt');
  });
});

describe('getMonacoLanguage', () => {
  it('maps known languages to their Monaco editor id', () => {
    expect(getMonacoLanguage('python')).toBe('python');
    expect(getMonacoLanguage('csharp')).toBe('csharp');
  });

  it('is case-insensitive', () => {
    expect(getMonacoLanguage('Python')).toBe('python');
  });

  it('falls back to plaintext for unrecognized languages', () => {
    expect(getMonacoLanguage('cobol')).toBe('plaintext');
    expect(getMonacoLanguage(undefined)).toBe('plaintext');
  });

  // Regression: the AI names languages in natural language ("C++", "C#"),
  // not the internal Monaco/devicon short codes — these used to fall
  // through to 'plaintext', silently losing syntax highlighting.
  it('recognizes the natural-language spellings the AI actually returns for C++ and C#', () => {
    expect(getMonacoLanguage('C++')).toBe('cpp');
    expect(getMonacoLanguage('C#')).toBe('csharp');
  });
});

// Regression: getLanguageColor, getLanguageIconUrl, getFileExtension and
// getMonacoLanguage all used to key directly off language?.toLowerCase(),
// so an AI response of "C++"/"C#" (-> "c++"/"c#") matched nothing in any of
// their lookup tables, even though the internal short codes 'cpp'/'csharp'
// were supported everywhere.
describe('normalizeLanguage', () => {
  it('maps natural-language spellings to the internal short codes', () => {
    expect(normalizeLanguage('C++')).toBe('cpp');
    expect(normalizeLanguage('c++')).toBe('cpp');
    expect(normalizeLanguage('C#')).toBe('csharp');
    expect(normalizeLanguage('Golang')).toBe('go');
  });

  it('leaves already-canonical short codes untouched', () => {
    expect(normalizeLanguage('cpp')).toBe('cpp');
    expect(normalizeLanguage('Python')).toBe('python');
  });

  it('passes unrecognized languages through unchanged (lowercased)', () => {
    expect(normalizeLanguage('Brainfuck')).toBe('brainfuck');
  });

  it('handles missing input without throwing', () => {
    expect(normalizeLanguage(undefined)).toBeUndefined();
  });
});

describe('getComplexityColor', () => {
  it('marks O(1) and O(log n) as the best (green) tier', () => {
    expect(getComplexityColor('O(1)')).toContain('green');
    expect(getComplexityColor('O(log n)')).toContain('green');
  });

  it('marks plain O(n) as the second (blue) tier, not O(n^2)', () => {
    expect(getComplexityColor('O(n)')).toContain('blue');
  });

  it('marks quadratic complexity as the worst (red) tier', () => {
    expect(getComplexityColor('O(n^2)')).toContain('red');
  });

  it('handles missing complexity values without throwing', () => {
    expect(getComplexityColor(undefined)).toContain('dark');
  });
});

describe('getSeverityColor / getLanguageColor', () => {
  it('returns a distinct class for each known severity level', () => {
    const low = getSeverityColor('low');
    const critical = getSeverityColor('critical');
    expect(low).not.toBe(critical);
  });

  it('falls back to a neutral color for unknown languages', () => {
    expect(getLanguageColor('brainfuck')).toContain('dark');
  });

  it('recognizes "C++" and "C#" the way the AI actually spells them', () => {
    expect(getLanguageColor('C++')).toBe(getLanguageColor('cpp'));
    expect(getLanguageColor('C#')).toBe(getLanguageColor('csharp'));
  });
});

describe('getLanguageIconUrl', () => {
  it('prefers the framework logo over the language logo when both are known', () => {
    expect(getLanguageIconUrl('javascript', 'react')).toContain('react');
  });

  it('falls back to the language logo when no framework is given', () => {
    expect(getLanguageIconUrl('python')).toContain('python');
  });

  it('returns null when neither language nor framework is recognized', () => {
    expect(getLanguageIconUrl('brainfuck', 'unknown-framework')).toBeNull();
  });

  it('resolves the C++ and C# logos even though the AI writes them as "C++"/"C#", not "cpp"/"csharp"', () => {
    expect(getLanguageIconUrl('C++')).toContain('cplusplus');
    expect(getLanguageIconUrl('C#')).toContain('csharp');
  });
});

describe('getFileExtension', () => {
  it('maps detected languages back to a sensible file extension for downloads', () => {
    expect(getFileExtension('python')).toBe('py');
    expect(getFileExtension('csharp')).toBe('cs');
    expect(getFileExtension('JavaScript')).toBe('js');
  });

  it('falls back to .txt for unrecognized languages', () => {
    expect(getFileExtension('brainfuck')).toBe('txt');
    expect(getFileExtension(undefined)).toBe('txt');
  });
});

describe('truncate', () => {
  it('leaves short strings untouched', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates long strings and appends an ellipsis', () => {
    expect(truncate('a very long string indeed', 10)).toBe('a very lon...');
  });
});

describe('cn', () => {
  it('joins truthy class names and drops falsy ones', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });
});
