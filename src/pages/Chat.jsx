import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { chatService } from '../services/chat';
import { analysisService } from '../services/analysis';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardContent } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Badge } from '../components/Common/Badge';
import { cn, getLanguageColor, getComplexityColor } from '../utils/helpers';
import {
  MessageSquare,
  ArrowLeft,
  Send,
  Loader2,
  Brain,
  FileCode,
  Copy,
  ChevronDown,
  X,
} from 'lucide-react';

export default function Chat() {
  const { analysisId } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadData();
  }, [analysisId]);

  const loadData = async () => {
    try {
      const [analysisData, chatData] = await Promise.all([
        analysisService.getAnalysis(analysisId),
        chatService.getChatHistory(analysisId),
      ]);
      setAnalysis(analysisData.analysis);
      setMessages(chatData.chats.map(chat => [
        { role: 'user', content: chat.user_message },
        { role: 'assistant', content: chat.ai_response },
      ]).flat());
    } catch (error) {
      toast.error('Failed to load chat');
      navigate('/history');
    } finally {
      setLoading(false);
    }
  };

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
      const response = await chatService.sendMessage(analysisId, userMessage);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="h-16 w-16 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-dark-900 dark:text-dark-100 mb-2">Analysis not found</h3>
        <Button onClick={() => navigate('/history')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back to History
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/history')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">AI Chat</h1>
          <p className="text-dark-600 dark:text-dark-400">
            Discussing: {analysis.framework ? `${analysis.framework} ` : ''}{analysis.language} analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getLanguageColor(analysis.language)}>{analysis.language}</Badge>
          {analysis.framework && <Badge variant="outline">{analysis.framework}</Badge>}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col h-[calc(100vh-14rem)]">
          <Card className="flex-1 flex flex-col min-h-0">
            <CardHeader
              title="Conversation"
              className="border-b border-dark-200 dark:border-dark-700"
            />
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-dark-500 dark:text-dark-400 py-12">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">Start a conversation</p>
                  <p className="text-sm mt-1">Ask questions about your analyzed code</p>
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
                  <div className={cn('max-w-[85%] p-3 rounded-2xl', msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-dark-100 dark:bg-dark-800 rounded-tl-none')}>
                    <div className="prose prose-sm prose-dark dark:prose-invert max-w-none">
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center flex-shrink-0">
                    <Brain className="h-4 w-4 text-primary-600 dark:text-primary-400 animate-pulse" />
                  </div>
                  <div className="max-w-[85%] p-3 rounded-2xl bg-dark-100 dark:bg-dark-800 rounded-tl-none">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </CardContent>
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
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Analysis Context" />
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-2">Code Summary</h4>
                <p className="text-sm text-dark-600 dark:text-dark-400 line-clamp-3">{analysis.summary}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                  <p className="text-xs text-dark-500 dark:text-dark-400">Time Complexity</p>
                  <Badge className={getComplexityColor(analysis.complexity_time)} size="sm">
                    {analysis.complexity_time}
                  </Badge>
                </div>
                <div className="p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50">
                  <p className="text-xs text-dark-500 dark:text-dark-400">Space Complexity</p>
                  <Badge className={getComplexityColor(analysis.complexity_space)} size="sm">
                    {analysis.complexity_space}
                  </Badge>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-2">Paradigm</h4>
                <Badge variant="outline">{analysis.paradigm}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Quick Actions" />
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" leftIcon={<FileCode className="h-4 w-4" />} onClick={() => navigate(`/analyze/${analysisId}`)}>
                View Full Analysis
              </Button>
              <Button variant="outline" className="w-full justify-start" leftIcon={<Copy className="h-4 w-4" />} onClick={() => navigator.clipboard.writeText(analysis.original_code || '')}>
                Copy Original Code
              </Button>
            </CardContent>
          </Card>

          <Card className="p-4 bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
            <div className="flex items-start gap-3">
              <Brain className="h-5 w-5 text-primary-600 dark:text-primary-400 mt-0.5" />
              <div>
                <h4 className="font-medium text-primary-900 dark:text-primary-100">Pro Tips</h4>
                <ul className="text-sm text-primary-700 dark:text-primary-300 mt-1 space-y-1">
                  <li>• Ask for specific optimizations</li>
                  <li>• Request alternative implementations</li>
                  <li>• Get explanations for complex parts</li>
                  <li>• Ask about best practices</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}