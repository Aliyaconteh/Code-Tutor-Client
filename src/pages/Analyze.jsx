import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../services/analysis';
import { chatService } from '../services/chat';
import toast from 'react-hot-toast';
import { Card, CardContent } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Badge } from '../components/Common/Badge';
import { Modal } from '../components/Common/Modal';
import { Dropdown } from '../components/Common/Dropdown';
import { LanguageLogo } from '../components/Common/LanguageLogo';
import { AnalyzingState } from '../components/Common/AnalyzingState';
import { CodeBlock } from '../components/Common/CodeBlock';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { cn, getComplexityColor, getMonacoLanguage, detectLanguageFromFilename, getFileExtension, formatRelativeTime } from '../utils/helpers';
import {
  FileText,
  Play,
  Loader2,
  Download,
  CheckCircle,
  AlertTriangle,
  Shield,
  Zap,
  Brain,
  MessageSquare,
  ArrowRight,
  Plus,
  UploadCloud,
  Bug,
  Sparkles,
  Clock,
  X,
} from 'lucide-react';

const languageOptions = [
  { value: 'auto', label: 'Auto Detect' },
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'ruby', label: 'Ruby' },
];

const resultTabs = [
  { id: 'summary', label: 'Summary', icon: Brain },
  { id: 'explanations', label: 'Explanations', icon: FileText },
  { id: 'complexity', label: 'Complexity', icon: Zap },
  { id: 'issues', label: 'Issues', icon: Shield },
  { id: 'optimizations', label: 'Optimizations', icon: ArrowRight },
  { id: 'refactored', label: 'Refactored', icon: CheckCircle },
];

const whatYouGet = [
  { icon: Bug, text: 'Bug and edge-case detection' },
  { icon: Shield, text: 'Security vulnerability scan' },
  { icon: Zap, text: 'Time & space complexity estimates' },
  { icon: Sparkles, text: 'Refactor & optimization suggestions' },
];

const defaultCode = `def fibonacci(n):
    """Calculate the nth Fibonacci number."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# Example usage
print(fibonacci(10))`;

// One-click starter snippets so a first-time user (or a professor watching a
// demo) can see the whole pipeline run without having their own code ready.
const EXAMPLES = [
  {
    label: 'Python · Recursion',
    language: 'python',
    code: defaultCode,
  },
  {
    label: 'JavaScript · Off-by-one bug',
    language: 'javascript',
    code: `function sumArray(arr) {
  let total = 0;
  for (let i = 0; i <= arr.length; i++) {
    total += arr[i];
  }
  return total;
}

console.log(sumArray([1, 2, 3, 4]));`,
  },
  {
    label: 'Java · OOP basics',
    language: 'java',
    code: `public class Animal {
    private String name;

    public Animal(String name) {
        this.name = name;
    }

    public String speak() {
        return name + " makes a sound.";
    }

    public static void main(String[] args) {
        Animal cat = new Animal("Cat");
        System.out.println(cat.speak());
    }
}`,
  },
];

const DEFAULT_PROVIDER = 'gemini';

export default function Analyze() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(defaultCode);
  const [language, setLanguage] = useState('auto');
  const [provider] = useState(DEFAULT_PROVIDER);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState('summary');
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const chatDocked = chatModalOpen && isDesktop;

  useEffect(() => {
    if (id) {
      loadAnalysis();
    }
  }, [id]);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const data = await analysisService.getAnalysis(id);
      setAnalysis(data.analysis);
      setCode(data.analysis.original_code);
      setLanguage(data.analysis.language.toLowerCase());
      setShowResults(true);
    } catch (error) {
      toast.error('Failed to load analysis');
      navigate('/analyze');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (analyzing) return;
    if (!code.trim()) {
      toast.error('Please enter some code to analyze');
      return;
    }

    setAnalyzing(true);
    try {
      const result = await analysisService.analyzeCode(code, language !== 'auto' ? language : undefined, provider);
      setAnalysis(result);
      setShowResults(true);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const processFile = (file) => {
    if (!file) return;
  
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      if (typeof content === 'string') {
        setCode(content);
        const detectedLang = detectLanguageFromFilename(file.name);
        setLanguage(detectedLang);
        toast.success('File loaded into editor!');
      } else {
        toast.error('Could not read file content.');
      }
    };
    reader.onerror = () => toast.error('Failed to read file.');
    reader.readAsText(file);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleLoadExample = (example) => {
    setCode(example.code);
    setLanguage(example.language);
    toast.success(`Loaded "${example.label}"`);
  };

  // Ctrl/Cmd+Enter analyzes from anywhere on the input screen, including
  // while the Monaco editor has focus.
  useEffect(() => {
    if (showResults) return;
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleAnalyze();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showResults, code, language, analyzing]);

  const handleNewAnalysis = () => {
    setCode(defaultCode);
    setLanguage('auto');
    setAnalysis(null);
    setShowResults(false);
    navigate('/analyze');
  };

  const handleDownloadCode = (codeToDownload, filename) => {
    const blob = new Blob([codeToDownload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
      </div>
    );
  }

  const tabCounts = {
    explanations: analysis?.line_explanations?.length || 0,
    issues: (analysis?.bugs?.length || 0) + (analysis?.security?.length || 0),
    optimizations: analysis?.optimizations?.length || 0,
  };

  return (
    <div className={cn('space-y-6 transition-[padding] duration-200', chatDocked && 'lg:pr-[26rem] xl:pr-[29rem]')}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 dark:text-dark-100">
            {id ? 'View Analysis' : 'Analyze Code'}
          </h1>
          <p className="text-dark-600 dark:text-dark-400 mt-1 text-sm sm:text-base">
            Paste code or upload a file to get AI-powered analysis
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {showResults && (
            <Button variant="outline" onClick={handleNewAnalysis} leftIcon={<Plus className="h-4 w-4" />}>
              New Analysis
            </Button>
          )}
          {analysis && analysis.id && (
            <Button
              variant={chatModalOpen ? 'secondary' : 'primary'}
              onClick={() => setChatModalOpen((prev) => !prev)}
              leftIcon={<MessageSquare className="h-4 w-4" />}
            >
              {chatModalOpen ? 'Close Chat' : 'Chat with AI'}
            </Button>
          )}
        </div>
      </div>

      {/* Input Section */}
      {!showResults && (
        <Card className="p-4 sm:p-6 w-full max-w-full mx-0">
          {analyzing ? (
            <AnalyzingState code={code} language={language} />
          ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-3">
              {/* Editor */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-sm font-medium text-dark-700 dark:text-dark-300">
                    Code Editor
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-dark-400 dark:text-dark-500">Try:</span>
                    {EXAMPLES.map((example) => (
                      <button
                        key={example.label}
                        type="button"
                        onClick={() => handleLoadExample(example)}
                        className="text-xs font-medium px-2.5 py-1 rounded-full border border-dark-200 dark:border-dark-700 text-dark-600 dark:text-dark-400 hover:border-primary-300 hover:text-primary-600 dark:hover:border-primary-700 dark:hover:text-primary-400 transition-colors"
                      >
                        {example.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".py,.js,.ts,.java,.cpp,.c,.cs,.php,.go,.rb"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={cn(
                    'relative border rounded-lg overflow-hidden transition-colors',
                    dragActive
                      ? 'border-primary-500 ring-2 ring-primary-500/20'
                      : 'border-dark-200 dark:border-dark-700'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-dark-50 dark:bg-dark-900 border-b border-dark-200 dark:border-dark-700">
                    <Dropdown
                      options={languageOptions}
                      value={language}
                      onSelect={(opt) => setLanguage(opt.value)}
                      placeholder="Language"
                      className="w-40 sm:w-48"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1 text-xs font-medium text-dark-500 dark:text-dark-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      >
                        <UploadCloud className="h-3.5 w-3.5" /> Upload file
                      </button>
                      <span className="text-xs text-dark-500 dark:text-dark-400">
                        {code.split('\n').length} lines
                      </span>
                    </div>
                  </div>
                  <div className="h-64 sm:h-96 lg:h-[calc(100vh-24rem)] lg:min-h-[420px] relative">
                    <Editor
                      defaultLanguage={getMonacoLanguage(language)}
                      value={code}
                      onChange={(value) => value && setCode(value)}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        lineNumbers: 'on',
                        wordWrap: 'on',
                        tabSize: 2,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                      }}
                    />
                    {dragActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-primary-500/10 backdrop-blur-[1px] pointer-events-none">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-dark-900 border border-primary-300 dark:border-primary-700 shadow-lg">
                          <UploadCloud className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                          <span className="text-sm font-medium text-dark-900 dark:text-dark-100">Drop your file to load it</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-dark-400 dark:text-dark-500 mt-2">
                  Drag and drop a file anywhere on the editor, or click "Upload file" · .py, .js, .ts, .java, .cpp, .c, .cs, .php, .go, .rb · max 10MB
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <Card className="p-4">
                <h3 className="font-medium text-dark-900 dark:text-dark-100 mb-3">What you'll get</h3>
                <ul className="space-y-2.5">
                  {whatYouGet.map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-start gap-2.5 text-sm text-dark-600 dark:text-dark-400">
                      <Icon className="h-4 w-4 text-primary-500 flex-shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Button
                onClick={handleAnalyze}
                className="w-full"
                size="lg"
                leftIcon={<Play className="h-4 w-4" />}
                disabled={!code.trim()}
              >
                Analyze Code
              </Button>

              <p className="text-center text-xs text-dark-500 dark:text-dark-400">
                This will use 1 AI request from your quota
              </p>
              <p className="text-center text-xs text-dark-400 dark:text-dark-500">
                <kbd className="px-1.5 py-0.5 rounded border border-dark-300 dark:border-dark-600 bg-dark-50 dark:bg-dark-800 font-mono text-[10px]">Ctrl</kbd>
                {' '}+{' '}
                <kbd className="px-1.5 py-0.5 rounded border border-dark-300 dark:border-dark-600 bg-dark-50 dark:bg-dark-800 font-mono text-[10px]">Enter</kbd>
                {' '}to analyze
              </p>
            </div>
          </div>
          )}
        </Card>
      )}

      {/* Results Section */}
      {showResults && analysis && (
        <div className="space-y-6">
          <Card className="w-full max-w-full mx-0 overflow-hidden">
            <div className="flex items-start gap-3 sm:gap-4 mb-6">
              <LanguageLogo language={analysis.language} framework={analysis.framework} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
                  Analysis Result
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-0.5">
                  <h2 className="text-lg sm:text-xl font-semibold text-dark-900 dark:text-dark-100 truncate">
                    {analysis.framework ? `${analysis.framework} ` : ''}{analysis.language}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {analysis.paradigm && <Badge variant="outline" size="sm">{analysis.paradigm}</Badge>}
                    <Badge className={getComplexityColor(analysis.complexity_time)} size="sm">
                      <Zap className="h-3 w-3" /> {analysis.complexity_time || 'N/A'}
                    </Badge>
                    <Badge className={getComplexityColor(analysis.complexity_space)} size="sm">
                      <Brain className="h-3 w-3" /> {analysis.complexity_space || 'N/A'}
                    </Badge>
                  </div>
                </div>
                {analysis.created_at && (
                  <p className="flex items-center gap-1 text-xs text-dark-500 dark:text-dark-400 mt-1.5">
                    <Clock className="h-3 w-3" /> Analyzed {formatRelativeTime(analysis.created_at)}
                  </p>
                )}
              </div>
            </div>
            <CardContent className="w-full">
              {/* Tabs - scrollable on mobile */}
              <div className="flex gap-2 overflow-x-auto pb-1 mb-6 -mx-1 px-1 scrollbar-thin">
                {resultTabs.map(({ id: tabId, label, icon: Icon }) => (
                  <button
                    key={tabId}
                    onClick={() => setActiveTab(tabId)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0',
                      activeTab === tabId
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-dark-600 hover:text-dark-900 hover:bg-dark-100 dark:text-dark-400 dark:hover:bg-dark-800'
                    )}
                  >
                    <Icon className="h-4 w-4" /> {label}
                    {tabCounts[tabId] > 0 && (
                      <span
                        className={cn(
                          'inline-flex items-center justify-center h-4 min-w-[1rem] px-1 rounded-full text-[10px] font-semibold text-white',
                          tabId === 'issues' ? 'bg-red-500' : 'bg-dark-400 dark:bg-dark-500'
                        )}
                      >
                        {tabCounts[tabId]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              {activeTab === 'summary' && (
                <div className="space-y-6">
                  {analysis.summary ? (
                    <p className="text-dark-700 dark:text-dark-300 text-sm sm:text-base leading-relaxed">
                      {analysis.summary}
                    </p>
                  ) : (
                    <p className="text-dark-500 dark:text-dark-400 text-sm italic">
                      No summary was returned for this analysis.
                    </p>
                  )}

                  {(tabCounts.issues > 0 || tabCounts.optimizations > 0 || tabCounts.explanations > 0) && (
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-dark-100 dark:border-dark-800">
                      {tabCounts.issues > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('issues')}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-full border border-dark-200 dark:border-dark-700 text-dark-700 dark:text-dark-300 hover:border-red-300 hover:bg-red-50 dark:hover:border-red-800 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                          {tabCounts.issues} issue{tabCounts.issues === 1 ? '' : 's'} found
                        </button>
                      )}
                      {tabCounts.optimizations > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('optimizations')}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-full border border-dark-200 dark:border-dark-700 text-dark-700 dark:text-dark-300 hover:border-green-300 hover:bg-green-50 dark:hover:border-green-800 dark:hover:bg-green-900/20 transition-colors"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-green-500" />
                          {tabCounts.optimizations} optimization{tabCounts.optimizations === 1 ? '' : 's'} suggested
                        </button>
                      )}
                      {tabCounts.explanations > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('explanations')}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-full border border-dark-200 dark:border-dark-700 text-dark-700 dark:text-dark-300 hover:border-primary-300 hover:bg-primary-50 dark:hover:border-primary-700 dark:hover:bg-primary-900/20 transition-colors"
                        >
                          <FileText className="h-3.5 w-3.5 text-primary-500" />
                          {tabCounts.explanations} line{tabCounts.explanations === 1 ? '' : 's'} explained
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'explanations' && (
                <div className="space-y-4">
                  {analysis.line_explanations?.length > 0 ? (
                    analysis.line_explanations.map((item, index) => (
                      <div key={index} className="p-4 rounded-lg bg-dark-50 dark:bg-dark-800/50 border border-dark-200 dark:border-dark-700">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                          <span className="font-mono text-sm text-dark-500 dark:text-dark-400 min-w-[3rem]">
                            L{item.line}
                          </span>
                          <code className="font-mono text-sm text-dark-700 dark:text-dark-300 bg-dark-100 dark:bg-dark-700 px-2 py-0.5 rounded break-all">
                            {item.code}
                          </code>
                          <p className="flex-1 text-dark-600 dark:text-dark-400 text-sm">{item.explanation}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-dark-500 dark:text-dark-400 py-8">No line-by-line explanations available</p>
                  )}
                </div>
              )}

              {activeTab === 'complexity' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Card className="p-4">
                    <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-3 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-yellow-500" /> Time Complexity
                    </h4>
                    <Badge className={getComplexityColor(analysis.complexity_time)} size="lg">
                      {analysis.complexity_time || 'Not analyzed'}
                    </Badge>
                    <p className="text-sm text-dark-500 dark:text-dark-400 mt-3">
                      Estimated Big-O time complexity based on algorithm analysis.
                    </p>
                  </Card>
                  <Card className="p-4">
                    <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-3 flex items-center gap-2">
                      <Brain className="h-5 w-5 text-purple-500" /> Space Complexity
                    </h4>
                    <Badge className={getComplexityColor(analysis.complexity_space)} size="lg">
                      {analysis.complexity_space || 'Not analyzed'}
                    </Badge>
                    <p className="text-sm text-dark-500 dark:text-dark-400 mt-3">
                      Estimated Big-O space complexity based on memory usage patterns.
                    </p>
                  </Card>
                </div>
              )}

              {activeTab === 'issues' && (
                <div className="space-y-4">
                  {(analysis.bugs?.length > 0 || analysis.security?.length > 0) ? (
                    <>
                      {analysis.bugs?.length > 0 && (
                        <div>
                          <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-3 flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-500" /> Bugs Detected ({analysis.bugs.length})
                          </h4>
                          <div className="space-y-3">
                            {analysis.bugs.map((bug, index) => (
                              <div key={index} className="p-4 rounded-lg border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10">
                                <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                                  <Badge variant="danger" size="sm" className="self-start">{bug.severity}</Badge>
                                  <div className="flex-1">
                                    <p className="font-medium text-dark-900 dark:text-dark-100">{bug.description}</p>
                                    {bug.line && <p className="text-sm text-dark-500 dark:text-dark-400">Line {bug.line}</p>}
                                    {bug.suggestion && <p className="text-sm text-green-600 dark:text-green-400 mt-1">💡 {bug.suggestion}</p>}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {analysis.security?.length > 0 && (
                        <div>
                          <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-3 flex items-center gap-2">
                            <Shield className="h-5 w-5 text-orange-500" /> Security Issues ({analysis.security.length})
                          </h4>
                          <div className="space-y-3">
                            {analysis.security.map((sec, index) => (
                              <div key={index} className="p-4 rounded-lg border border-orange-200 dark:border-orange-900/30 bg-orange-50 dark:bg-orange-900/10">
                                <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                                  <Badge variant="warning" size="sm" className="self-start">{sec.severity}</Badge>
                                  <div className="flex-1">
                                    <p className="font-medium text-dark-900 dark:text-dark-100">{sec.type}: {sec.description}</p>
                                    {sec.line && <p className="text-sm text-dark-500 dark:text-dark-400">Line {sec.line}</p>}
                                    {sec.recommendation && <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">🔒 {sec.recommendation}</p>}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-2">No Issues Found!</h4>
                      <p className="text-dark-600 dark:text-dark-400">Your code appears to be free of bugs and security vulnerabilities.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'optimizations' && (
                <div className="space-y-4">
                  {analysis.optimizations?.length > 0 ? (
                    analysis.optimizations.map((opt, index) => (
                      <div key={index} className="p-4 rounded-lg border border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                          <Badge variant="success" size="sm" className="self-start">{opt.type}</Badge>
                          <div className="flex-1">
                            <p className="font-medium text-dark-900 dark:text-dark-100">{opt.description}</p>
                            {opt.line && <p className="text-sm text-dark-500 dark:text-dark-400">Line {opt.line}</p>}
                            {opt.improved_code && (
                              <div className="mt-3">
                                <p className="text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">Improved version:</p>
                                <CodeBlock code={opt.improved_code} language={analysis.language} maxHeight="16rem" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-dark-500 dark:text-dark-400 py-8">No optimization suggestions available</p>
                  )}
                </div>
              )}

              {activeTab === 'refactored' && (
                <div className="space-y-4">
                  {analysis.refactored_code ? (
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                        <h4 className="font-medium text-dark-900 dark:text-dark-100">Refactored Code</h4>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadCode(analysis.refactored_code, `refactored.${getFileExtension(analysis.language)}`)}
                          leftIcon={<Download className="h-4 w-4" />}
                        >
                          Download
                        </Button>
                      </div>
                      <CodeBlock code={analysis.refactored_code} language={analysis.language} />
                    </div>
                  ) : (
                    <p className="text-center text-dark-500 dark:text-dark-400 py-8">No refactored version available</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chat with AI: docked side panel on desktop (file stays visible on the
          left, like Claude's panel in VS Code), a centered modal on mobile/tablet
          where there isn't room for both side by side. */}
      {chatDocked ? (
        <div
          className="flex fixed top-16 right-0 bottom-0 w-[26rem] xl:w-[29rem] flex-col bg-white dark:bg-dark-900 border-l border-dark-200 dark:border-dark-700 shadow-2xl z-40 motion-safe:animate-slide-in-right"
          role="complementary"
          aria-label="Chat with AI"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-dark-200 dark:border-dark-700 flex-shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                <Brain className="h-4 w-4 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100">Chat with AI</h3>
                <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
                  Ask follow-up questions about your analyzed code
                </p>
              </div>
            </div>
            <button
              onClick={() => setChatModalOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-dark-400 hover:text-dark-600 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ChatPanel analysis={analysis} className="flex-1 min-h-0" />
        </div>
      ) : (
        <Modal
          isOpen={chatModalOpen}
          onClose={() => setChatModalOpen(false)}
          title="Chat with AI"
          description="Ask follow-up questions about your analyzed code"
          size="lg"
          className="max-w-full sm:max-w-lg md:max-w-xl lg:max-w-2xl"
        >
          <ChatPanel analysis={analysis} />
        </Modal>
      )}
    </div>
  );
}

function ChatPanel({ analysis, className }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setSending(true);

    try {
      const response = await chatService.sendMessage(analysis.id, userMessage);
      let aiContent = response.chat.ai_response;
      try {
        const parsed = JSON.parse(aiContent);
        aiContent = parsed.message || aiContent;
      } catch (e) { /* Not a JSON string, use as is */ }

      setMessages(prev => [...prev, { role: 'assistant', content: aiContent }]);
    } catch (error) {
      toast.error('Failed to send message');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={cn('flex flex-col', className || 'h-[60vh] sm:h-[500px]')}>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-dark-500 dark:text-dark-400 py-8">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Ask me anything about your code!</p>
            <p className="text-sm mt-1">Try: "How can I optimize this?" or "Explain the time complexity"</p>
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}>
            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', msg.role === 'user' ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-dark-100 dark:bg-dark-800')}>
              {msg.role === 'user' ? (
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">U</span>
              ) : (
                <Brain className="h-4 w-4 text-primary-600 dark:text-primary-400" />
              )}
            </div>
            <div className={cn('max-w-[85%] sm:max-w-[80%] p-3 rounded-2xl', msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-dark-100 dark:bg-dark-800 rounded-tl-none')}>
              <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="p-4 border-t border-dark-200 dark:border-dark-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up question..."
            className="flex-1 input"
            disabled={sending}
          />
          <Button type="submit" loading={sending} disabled={!input.trim()}>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}