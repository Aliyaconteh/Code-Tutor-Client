import { useState } from 'react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import csharp from 'react-syntax-highlighter/dist/esm/languages/prism/csharp';
import php from 'react-syntax-highlighter/dist/esm/languages/prism/php';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import ruby from 'react-syntax-highlighter/dist/esm/languages/prism/ruby';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn, normalizeLanguage } from '../../utils/helpers';

SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('cpp', cpp);
SyntaxHighlighter.registerLanguage('c', c);
SyntaxHighlighter.registerLanguage('csharp', csharp);
SyntaxHighlighter.registerLanguage('php', php);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('ruby', ruby);

const SUPPORTED = new Set(['python', 'javascript', 'typescript', 'java', 'cpp', 'c', 'csharp', 'php', 'go', 'ruby']);

function resolveLanguage(language) {
  const lang = normalizeLanguage(language);
  return SUPPORTED.has(lang) ? lang : 'javascript';
}

// Small, theme-aware syntax-highlighted code block with a one-click copy
// button. Used anywhere the app shows AI-generated code (refactors,
// optimization snippets) so it reads like a real editor, not a <pre> dump.
export function CodeBlock({ code, language, className = '', maxHeight = '28rem' }) {
  const { darkMode } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn('relative group rounded-lg overflow-hidden border border-dark-200 dark:border-dark-700', className)}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy code"
        className={cn(
          'absolute top-2 right-2 z-10 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-all',
          'bg-dark-800/80 text-dark-200 hover:bg-dark-800 opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
          copied && 'opacity-100'
        )}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <SyntaxHighlighter
        language={resolveLanguage(language)}
        style={darkMode ? oneDark : oneLight}
        customStyle={{
          margin: 0,
          padding: '1rem',
          fontSize: '0.8125rem',
          maxHeight,
          background: darkMode ? '#0f172a' : '#f8fafc',
        }}
        wrapLongLines
      >
        {code || ''}
      </SyntaxHighlighter>
    </div>
  );
}

export default CodeBlock;
