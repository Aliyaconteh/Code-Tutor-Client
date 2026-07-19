import { Link } from 'react-router-dom';
import { Button } from '../components/Common/Button';
import { Card } from '../components/Common/Card';
import { cn } from '../utils/helpers';
import {
  Code,
  Brain,
  Zap,
  Shield,
  MessageSquare,
  BarChart,
  ArrowRight,
  CheckCircle,
  Terminal,
  FileCode,
  Search,
  Filter,
  Clock,
  Languages,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description: 'Get comprehensive code analysis using Google Gemini or OpenAI including complexity, bugs, security issues, and optimizations.',
  },
  {
    icon: Zap,
    title: 'Instant Results',
    description: 'Receive detailed analysis within seconds. Support for 10+ programming languages with automatic detection.',
  },
  {
    icon: Shield,
    title: 'Security & Bug Detection',
    description: 'Identify vulnerabilities, bugs, and code smells with severity ratings and actionable recommendations.',
  },
  {
    icon: MessageSquare,
    title: 'Interactive AI Chat',
    description: 'Ask follow-up questions about your code. Get explanations, improvements, and learning guidance.',
  },
  {
    icon: BarChart,
    title: 'History & Analytics',
    description: 'Track your progress with searchable history, language statistics, and AI usage analytics.',
  },
  {
    icon: Code,
    title: 'Monaco Editor',
    description: 'Professional code editing experience with syntax highlighting, IntelliSense, and theme support.',
  },
];

const supportedLanguages = [
  { name: 'Python', icon: '🐍', ext: '.py' },
  { name: 'JavaScript', icon: '📜', ext: '.js' },
  { name: 'TypeScript', icon: '📘', ext: '.ts' },
  { name: 'Java', icon: '☕', ext: '.java' },
  { name: 'C++', icon: '⚡', ext: '.cpp' },
  { name: 'C', icon: '#include', ext: '.c' },
  { name: 'C#', icon: '#', ext: '.cs' },
  { name: 'PHP', icon: '$', ext: '.php' },
  { name: 'Go', icon: '🐹', ext: '.go' },
  { name: 'Ruby', icon: '💎', ext: '.rb' },
];

const howItWorks = [
  {
    step: '01',
    title: 'Paste or Upload Code',
    description: 'Write code directly in the Monaco editor or upload a source file.',
  },
  {
    step: '02',
    title: 'AI Analysis',
    description: 'Our AI analyzes your code for complexity, bugs, security, and optimizations.',
  },
  {
    step: '03',
    title: 'Get Insights',
    description: 'Receive detailed explanations, refactored code, and chat with AI for clarifications.',
  },
  {
    step: '04',
    title: 'Track Progress',
    description: 'Save analyses to history, search past work, and monitor your learning journey.',
  },
];

const analysisFeatures = [
  'Automatic language & framework detection',
  'Line-by-line code explanations',
  'Big-O time & space complexity',
  'Security vulnerability detection',
  'Bug identification with fixes',
  'Optimization suggestions',
  'Refactored/optimized code version',
  'Interactive follow-up chat',
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-primary-50/50 to-white dark:from-dark-950 dark:via-dark-900 dark:to-dark-950">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-dark-950/80 backdrop-blur-lg border-b border-dark-200 dark:border-dark-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Code className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              <span className="text-xl font-bold text-dark-900 dark:text-dark-100">
                Smart Code Tutor
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started Free</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-16">
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 text-sm font-medium mb-6 animate-fade-in">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                </span>
                Now with AI Chat & History Tracking
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-dark-900 dark:text-dark-100 tracking-tight mb-6 animate-slide-up">
                Understand Your Code{' '}
                <span className="text-primary-600 dark:text-primary-400">Like Never Before</span>
              </h1>
              <p className="text-lg sm:text-xl text-dark-600 dark:text-dark-400 mb-8 max-w-2xl mx-auto animate-slide-up animation-delay-100">
                Paste code or upload files to get instant AI-powered analysis with complexity estimates, 
                security checks, bug detection, and interactive follow-up questions.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up animation-delay-200">
                <Link to="/register">
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Start Analyzing Free
                  </Button>
                </Link>
                <Link to="#features">
                  <Button variant="outline" size="lg">View Features</Button>
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-dark-500 dark:text-dark-400 animate-fade-in animation-delay-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  No credit card required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  10+ languages supported
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Free tier available
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 lg:py-28 bg-white dark:bg-dark-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
                Everything You Need to{' '}
                <span className="text-primary-600 dark:text-primary-400">Master Your Code</span>
              </h2>
              <p className="text-lg text-dark-600 dark:text-dark-400">
                Comprehensive analysis powered by state-of-the-art AI models
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={feature.title} hover className="group">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-dark-600 dark:text-dark-400">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-dark-50 dark:bg-dark-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-6">
                  How It Works
                </h2>
                <p className="text-lg text-dark-600 dark:text-dark-400 mb-8">
                  Get from code to insights in four simple steps
                </p>
                <div className="space-y-6">
                  {howItWorks.map((step) => (
                    <div key={step.step} className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-600 text-white flex items-center justify-center text-xl font-bold">
                        {step.step}
                      </div>
                      <div>
                        <h3 className="font-semibold text-dark-900 dark:text-dark-100 mb-1">
                          {step.title}
                        </h3>
                        <p className="text-dark-600 dark:text-dark-400">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <Card className="p-6">
                  <div className="space-y-4 font-mono text-sm">
                    <div className="flex items-center gap-2 text-green-500">
                      <span>{'>'}{'>'}</span> <span>code = "</span><span className="text-yellow-300">def fibonacci(n):</span><span>"</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-500">
                      <span>{'>'}{'>'}</span> <span>analyze(code)</span>
                    </div>
                    <div className="border-t border-dark-200 dark:border-dark-700 pt-4 space-y-2 text-dark-400">
                      <div>📊 <span className="font-medium">Language:</span> Python</div>
                      <div>⚡ <span className="font-medium">Time Complexity:</span> O(2^n)</div>
                      <div>💾 <span className="font-medium">Space Complexity:</span> O(n)</div>
                      <div>🔍 <span className="font-medium">Issues Found:</span> Exponential time</div>
                      <div>💡 <span className="font-medium">Suggestion:</span> Use memoization</div>
                    </div>
                    <div className="bg-dark-900 dark:bg-dark-950 rounded-lg p-4 mt-4">
                      <div className="text-green-400">✓ Analysis complete</div>
                      <div className="text-primary-400 mt-2">💬 Ask follow-up questions...</div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-white dark:bg-dark-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
                Supported Languages
              </h2>
              <p className="text-lg text-dark-600 dark:text-dark-400">
                Automatic detection for 10+ programming languages and popular frameworks
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {supportedLanguages.map((lang) => (
                <Card key={lang.name} hover className="text-center py-6">
                  <div className="text-3xl mb-2">{lang.icon}</div>
                  <div className="font-semibold text-dark-900 dark:text-dark-100">{lang.name}</div>
                  <div className="text-xs text-dark-500 dark:text-dark-400 mt-1">{lang.ext}</div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-dark-50 dark:bg-dark-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
                Analysis Capabilities
              </h2>
              <p className="text-lg text-dark-600 dark:text-dark-400">
                Deep insights powered by advanced AI models
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {analysisFeatures.map((feature, index) => (
                <div key={index} className="flex items-start gap-3 p-4 rounded-xl bg-white dark:bg-dark-900 border border-dark-200 dark:border-dark-800 hover:border-primary-200 dark:hover:border-primary-800 transition-colors">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-dark-700 dark:text-dark-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28 bg-primary-600">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Understand Your Code Better?
            </h2>
            <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of developers who use Smart Code Tutor to improve their code quality and learn faster.
            </p>
            <Link to="/register">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-primary-700" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Get Started Free
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-white dark:bg-dark-950 border-t border-dark-200 dark:border-dark-800 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4">
                <Code className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                <span className="text-xl font-bold text-dark-900 dark:text-dark-100">
                  Smart Code Tutor
                </span>
              </Link>
              <p className="text-dark-600 dark:text-dark-400 text-sm">
                AI-powered code analysis and tutoring platform for developers.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><Link to="/analyze" className="hover:text-primary-600 dark:hover:text-primary-400">Analyze Code</Link></li>
                <li><Link to="/history" className="hover:text-primary-600 dark:hover:text-primary-400">History</Link></li>
                <li><Link to="/dashboard" className="hover:text-primary-600 dark:hover:text-primary-400">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">About</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Blog</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Privacy</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Terms</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-dark-200 dark:border-dark-800 text-center text-sm text-dark-500 dark:text-dark-400">
            © 2024 Smart Code Tutor. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}