import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../services/analysis';
import { chatService } from '../services/chat';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardContent } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Badge } from '../components/Common/Badge';
import { Modal } from '../components/Common/Modal';
import { Dropdown } from '../components/Common/Dropdown';
import { cn, getLanguageColor, getSeverityColor, getComplexityColor, getMonacoLanguage, detectLanguageFromFilename } from '../utils/helpers';
import {
  FileText,
  Play,
  Loader2,
  Copy,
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

// Fixed provider — the manual AI-provider selector has been removed from the UI.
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

  const handleNewAnalysis = () => {
    setCode(defaultCode);
    setLanguage('auto');
    setAnalysis(null);
    setShowResults(false);
    navigate('/analyze');
  };

  const handleCopyCode = (codeToCopy) => {
    navigator.clipboard.writeText(codeToCopy);
    toast.success('Copied to clipboard!');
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">
            {id ? 'View Analysis' : 'Analyze Code'}
          </h1>
          <p className="text-dark-600 dark:text-dark-400 mt-1">
            Paste code or upload a file to get AI-powered analysis
          </p>
        </div>
        <div className="flex gap-2">
          {showResults && (
            <Button variant="outline" onClick={handleNewAnalysis} leftIcon={<Plus className="h-4 w-4" />}>
              New Analysis
            </Button>
          )}
          {analysis && analysis.id && !id && (
            <Button onClick={() => setChatModalOpen(true)} leftIcon={<MessageSquare className="h-4 w-4" />}>
              Chat with AI
            </Button>
          )}
        </div>
      </div>

      {!showResults && (
        <Card className="p-4 sm:p-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                  Code Editor
                </label>
                <div className="relative border border-dark-200 dark:border-dark-700 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-dark-50 dark:bg-dark-900 border-b border-dark-200 dark:border-dark-700">
                    <Dropdown
                      options={languageOptions}
                      value={language}
                      onSelect={(opt) => setLanguage(opt.value)}
                      placeholder="Language"
                      className="w-40"
                    />
                    <span className="text-xs text-dark-500 dark:text-dark-400">
                      {code.split('\n').length} lines
                    </span>
                  </div>
                  <Editor
                    height="400px"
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
                </div>
              </div>

              {/* File upload: click-to-browse (via ref, no longer relies on implicit label behavior) + drag & drop */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".py,.js,.ts,.java,.cpp,.c,.cs,.php,.go,.rb"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={cn(
                    'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center cursor-pointer transition-colors',
                    dragActive
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-dark-200 dark:border-dark-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-dark-50 dark:hover:bg-dark-800/50'
                  )}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
                      <p className="text-sm font-medium text-dark-700 dark:text-dark-300">Analyzing file…</p>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-dark-400 dark:text-dark-500" />
                      <p className="text-sm font-medium text-dark-700 dark:text-dark-300">
                        <span className="text-primary-600 dark:text-primary-400">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-dark-500 dark:text-dark-400">
                        .py, .js, .ts, .java, .cpp, .c, .cs, .php, .go, .rb · max 10MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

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
                loading={analyzing}
                leftIcon={<Play className="h-4 w-4" />}
              >
                {analyzing ? 'Analyzing...' : 'Analyze Code'}
              </Button>

              <p className="text-center text-xs text-dark-500 dark:text-dark-400">
                This will use 1 AI request from your quota
              </p>
            </div>
          </div>
        </Card>
      )}

      {showResults && analysis && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Analysis Results"
              description={analysis.summary}
              action={
                <div className="flex items-center gap-2">
                  <Badge className={getLanguageColor(analysis.language)}>{analysis.language}</Badge>
                  {analysis.framework && <Badge variant="outline">{analysis.framework}</Badge>}
                  {analysis.paradigm && <Badge variant="outline" size="sm">{analysis.paradigm}</Badge>}
                </div>
              }
            />
            <CardContent>
              <div className="flex gap-2 overflow-x-auto pb-1 mb-6 -mx-1 px-1">
                {resultTabs.map(({ id: tabId, label, icon: Icon }) => (
                  <button
                    key={tabId}
                    onClick={() => setActiveTab(tabId)}
                    className={cn(
                      'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0',
                      activeTab === tabId
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-dark-600 hover:text-dark-900 hover:bg-dark-100 dark:text-dark-400 dark:hover:bg-dark-800'
                    )}
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
              </div>

              {activeTab === 'summary' && (
                <div className="space-y-6">
                  <div className="prose prose-dark dark:prose-invert max-w-none">
                    {analysis.summary && <p className="text-dark-700 dark:text-dark-300">{analysis.summary}</p>}
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                      <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-2">Time Complexity</h4>
                      <Badge className={getComplexityColor(analysis.complexity_time)} size="lg">
                        {analysis.complexity_time || 'N/A'}
                      </Badge>
                    </div>
                    <div className="p-4 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                      <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-2">Space Complexity</h4>
                      <Badge className={getComplexityColor(analysis.complexity_space)} size="lg">
                        {analysis.complexity_space || 'N/A'}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'explanations' && (
                <div className="space-y-4">
                  {analysis.line_explanations?.length > 0 ? (
                    analysis.line_explanations.map((item, index) => (
                      <div key={index} className="p-4 rounded-lg bg-dark-50 dark:bg-dark-800/50 border border-dark-200 dark:border-dark-700">
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-sm text-dark-500 dark:text-dark-400 min-w-[3rem]">
                            L{item.line}
                          </span>
                          <code className="font-mono text-sm text-dark-700 dark:text-dark-300 bg-dark-100 dark:bg-dark-700 px-2 py-0.5 rounded">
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
                <div className="grid md:grid-cols-2 gap-6">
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
                                <div className="flex items-start gap-3">
                                  <Badge variant="danger" size="sm">{bug.severity}</Badge>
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
                                <div className="flex items-start gap-3">
                                  <Badge variant="warning" size="sm">{sec.severity}</Badge>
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
                        <div className="flex items-start gap-3">
                          <Badge variant="success" size="sm">{opt.type}</Badge>
                          <div className="flex-1">
                            <p className="font-medium text-dark-900 dark:text-dark-100">{opt.description}</p>
                            {opt.line && <p className="text-sm text-dark-500 dark:text-dark-400">Line {opt.line}</p>}
                            {opt.improved_code && (
                              <div className="mt-3">
                                <p className="text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">Improved version:</p>
                                <pre className="bg-dark-900 dark:bg-dark-950 rounded p-3 overflow-x-auto text-sm">
                                  <code>{opt.improved_code}</code>
                                </pre>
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
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleCopyCode(analysis.refactored_code)} leftIcon={<Copy className="h-4 w-4" />}>
                            Copy
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDownloadCode(analysis.refactored_code, `refactored.${language}`)} leftIcon={<Download className="h-4 w-4" />}>
                            Download
                          </Button>
                        </div>
                      </div>
                      <pre className="bg-dark-900 dark:bg-dark-950 rounded-lg p-4 overflow-x-auto">
                        <code className="text-sm font-mono text-dark-100">{analysis.refactored_code}</code>
                      </pre>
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

      <Modal
        isOpen={chatModalOpen}
        onClose={() => setChatModalOpen(false)}
        title="Chat with AI"
        description="Ask follow-up questions about your analyzed code"
        size="lg"
      >
        <ChatPanel analysis={analysis} onClose={() => setChatModalOpen(false)} />
      </Modal>
    </div>
  );
}

function ChatPanel({ analysis, onClose }) {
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
    <div className="flex flex-col h-[500px]">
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
            <div className={cn('max-w-[80%] p-3 rounded-2xl', msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-dark-100 dark:bg-dark-800 rounded-tl-none')}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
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