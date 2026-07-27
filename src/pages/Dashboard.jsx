import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profile';
import { historyService } from '../services/history';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardContent } from '../components/Common/Card';
import { Badge } from '../components/Common/Badge';
import { Button } from '../components/Common/Button';
import { LanguageLogo } from '../components/Common/LanguageLogo';
import { formatRelativeTime, getLanguageColor, getComplexityColor, cn } from '../utils/helpers';
import {
  FileCode,
  Languages,
  Zap,
  Brain,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowRight,
  Plus,
  Search,
  Filter,
  Settings,
  Sparkles,
} from 'lucide-react';

const statCards = [
  { label: 'Total Analyses', icon: FileCode, color: 'bg-blue-500', key: 'totalAnalyses' },
  { label: 'AI Requests', icon: Brain, color: 'bg-purple-500', key: 'totalAiRequests' },
  { label: 'This Month', icon: TrendingUp, color: 'bg-green-500', key: 'thisMonthAnalyses' },
  { label: 'Favorite Language', icon: Languages, color: 'bg-orange-500', key: 'favoriteLanguage' },
];

const quickActions = [
  { to: '/analyze', label: 'New Analysis', description: 'Start a fresh code review', icon: Plus },
  { to: '/history', label: 'Browse History', description: 'Revisit past analyses', icon: Search },
  { to: '/history', label: 'Filter & Search', description: 'Narrow down your results', icon: Filter },
  { to: '/profile?tab=security', label: 'Settings', description: 'Manage your account', icon: Settings },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [dashboard, history] = await Promise.all([
        profileService.getDashboard(),
        historyService.getHistory({ limit: 5 }),
      ]);
      setDashboardData(dashboard);
      setRecentAnalyses(history.analyses || []);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Card className="h-36" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-28" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="h-80" />
          <Card className="h-80" />
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="h-56 lg:col-span-2" />
          <Card className="h-56" />
        </div>
      </div>
    );
  }

  const renderLanguageDistribution = () => {
    const langDist = dashboardData?.languageDistribution || {};
    const totalEntries = Object.values(langDist).reduce((a, b) => a + b, 0);

    if (Object.entries(langDist).length === 0) {
      return (
        <div className="text-center py-12">
          <Languages className="h-12 w-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
          <p className="text-dark-600 dark:text-dark-400">No language data yet</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {Object.entries(langDist)
          .sort(([, a], [, b]) => b - a)
          .map(([lang, count]) => (
            <div key={lang} className="flex items-center gap-3">
              <Badge className={cn(getLanguageColor(lang), 'w-24 justify-center flex-shrink-0')}>{lang}</Badge>
              <div className="flex-1 h-2.5 bg-dark-100 dark:bg-dark-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500"
                  style={{ width: `${(count / totalEntries) * 100}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-dark-700 dark:text-dark-300 w-8 text-right flex-shrink-0">
                {count}
              </span>
            </div>
          ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400">
              <Sparkles className="h-4 w-4" /> {getGreeting()}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 dark:text-dark-100 mt-1">
              Welcome back, {user?.name?.split(' ')[0] || 'Developer'}!
            </h1>
            <p className="text-dark-600 dark:text-dark-400 mt-2 max-w-md">
              Here's an overview of your code analysis activity
            </p>
          </div>
          <Link to="/analyze">
            <Button size="lg" leftIcon={<Plus className="h-4 w-4" />}>
              Analyze Code
            </Button>
          </Link>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const value = dashboardData?.overview?.[stat.key] ?? 0;
          const iconColor = stat.color.replace('bg-', 'text-');
          return (
            <Card key={stat.label} className="p-4 sm:p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className={cn('inline-flex p-2.5 sm:p-3 rounded-xl mb-3', stat.color + '/10')}>
                <stat.icon className={cn('h-5 w-5 sm:h-6 sm:w-6', iconColor)} />
              </div>
              <p className="text-xs sm:text-sm font-medium text-dark-600 dark:text-dark-400">
                {stat.label}
              </p>
              <p className="text-xl sm:text-3xl font-bold text-dark-900 dark:text-dark-100 mt-1 truncate">
                {stat.key === 'favoriteLanguage' ? (value || 'N/A') : value.toLocaleString()}
              </p>
              {stat.key === 'thisMonthAnalyses' && dashboardData?.overview?.monthlyGrowth !== undefined && (
                <div className="mt-2 flex items-center gap-1">
                  {dashboardData.overview.monthlyGrowth >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
                  )}
                  <span className={cn('text-xs font-medium', dashboardData.overview.monthlyGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                    {dashboardData.overview.monthlyGrowth >= 0 ? '+' : ''}{dashboardData.overview.monthlyGrowth}% vs last month
                  </span>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Recent Analyses"
            description="Your latest code analysis sessions"
            action={
              <Link to="/history">
                <Button variant="ghost" size="sm">
                  View all <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
          <CardContent>
            {recentAnalyses.length === 0 ? (
              <div className="text-center py-12">
                <FileCode className="h-12 w-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-dark-900 dark:text-dark-100 mb-2">
                  No analyses yet
                </h3>
                <p className="text-dark-600 dark:text-dark-400 mb-4">
                  Start by analyzing your first piece of code
                </p>
                <Link to="/analyze">
                  <Button leftIcon={<Plus className="h-4 w-4" />}>
                    Analyze Code
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentAnalyses.map((analysis) => (
                  <Link
                    key={analysis.id}
                    to={`/analyze/${analysis.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl border border-dark-100 dark:border-dark-800 hover:border-primary-200 dark:hover:border-primary-800 hover:bg-primary-50/40 dark:hover:bg-primary-900/10 hover:shadow-sm transition-all group"
                  >
                    <LanguageLogo language={analysis.language} framework={analysis.framework} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-dark-900 dark:text-dark-100 truncate">
                          {analysis.framework ? `${analysis.framework} ` : ''}{analysis.language}
                        </span>
                        {analysis.framework && (
                          <Badge variant="outline" size="sm" className="hidden sm:inline-flex">{analysis.framework}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-dark-500 dark:text-dark-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                          {formatRelativeTime(analysis.created_at)}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded text-xs font-medium', getComplexityColor(analysis.complexity_time))}>
                          {analysis.complexity_time}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-dark-300 dark:text-dark-600 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Language Distribution"
            description="Programming languages you've analyzed"
          />
          <CardContent>
            {renderLanguageDistribution()}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="AI Usage Statistics"
            description="Track your AI analysis usage"
          />
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                <Brain className="h-5 w-5 text-primary-600 dark:text-primary-400 mx-auto mb-2" />
                <p className="text-2xl sm:text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {dashboardData?.aiUsage?.totalRequests || 0}
                </p>
                <p className="text-xs sm:text-sm text-dark-600 dark:text-dark-400 mt-1">Total AI Requests</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-green-50 dark:bg-green-900/20">
                <Zap className="h-5 w-5 text-green-600 dark:text-green-400 mx-auto mb-2" />
                <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
                  {dashboardData?.aiUsage?.averagePerAnalysis || 0}
                </p>
                <p className="text-xs sm:text-sm text-dark-600 dark:text-dark-400 mt-1">Avg per Analysis</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20">
                <Languages className="h-5 w-5 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
                <p className="text-2xl sm:text-3xl font-bold text-purple-600 dark:text-purple-400 truncate">
                  {dashboardData?.overview?.favoriteLanguage || 'N/A'}
                </p>
                <p className="text-xs sm:text-sm text-dark-600 dark:text-dark-400 mt-1">Favorite Language</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20">
                <FileCode className="h-5 w-5 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
                <p className="text-2xl sm:text-3xl font-bold text-orange-600 dark:text-orange-400">
                  {dashboardData?.overview?.totalAnalyses || 0}
                </p>
                <p className="text-xs sm:text-sm text-dark-600 dark:text-dark-400 mt-1">Code Snippets</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Quick Actions" />
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {quickActions.map(({ to, label, description, icon: Icon }) => (
                <Link
                  key={label}
                  to={to}
                  className="flex items-start gap-3 p-3.5 rounded-xl border border-dark-200 dark:border-dark-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-colors group"
                >
                  <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 transition-colors flex-shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-dark-900 dark:text-dark-100">{label}</p>
                    <p className="text-xs text-dark-500 dark:text-dark-400 mt-0.5">{description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}