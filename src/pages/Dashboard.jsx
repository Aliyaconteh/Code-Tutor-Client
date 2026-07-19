import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profile';
import { historyService } from '../services/history';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardContent } from '../components/Common/Card';
import { Badge } from '../components/Common/Badge';
import { Button } from '../components/Common/Button';
import { formatRelativeTime, getLanguageColor, getComplexityColor, cn } from '../utils/helpers';
import {
  FileCode,
  Languages,
  Zap,
  Brain,
  TrendingUp,
  Clock,
  ArrowRight,
  Plus,
  Search,
  Filter,
  Settings,
} from 'lucide-react';

const statCards = [
  { label: 'Total Analyses', icon: FileCode, color: 'bg-blue-500', key: 'totalAnalyses' },
  { label: 'AI Requests', icon: Brain, color: 'bg-purple-500', key: 'totalAiRequests' },
  { label: 'This Month', icon: TrendingUp, color: 'bg-green-500', key: 'thisMonthAnalyses' },
  { label: 'Favorite Language', icon: Languages, color: 'bg-orange-500', key: 'favoriteLanguage' },
];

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-24" />
          ))}
        </div>
        <Card className="h-96" />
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
              <Badge className={getLanguageColor(lang)}>{lang}</Badge>
              <div className="flex-1 h-2 bg-dark-100 dark:bg-dark-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-600 rounded-full transition-all duration-500"
                  style={{ width: `${(count / totalEntries) * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium text-dark-700 dark:text-dark-300 w-12 text-right">
                {count}
              </span>
            </div>
          ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">
            Welcome back, {user?.name?.split(' ')[0] || 'Developer'}!
          </h1>
          <p className="text-dark-600 dark:text-dark-400 mt-1">
            Here's an overview of your code analysis activity
          </p>
        </div>
        <Link to="/analyze">
          <Button leftIcon={<Plus className="h-4 w-4" />}>
            Analyze Code
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const value = dashboardData?.overview?.[stat.key] ?? 0;
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-dark-600 dark:text-dark-400">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-dark-900 dark:text-dark-100 mt-1">
                    {stat.key === 'favoriteLanguage' ? value : value.toLocaleString()}
                  </p>
                </div>
                <div className={cn('p-3 rounded-xl', stat.color + '/10')}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
              {stat.key === 'thisMonthAnalyses' && dashboardData?.overview?.monthlyGrowth !== undefined && (
                <div className="mt-3 flex items-center gap-1">
                  <TrendingUp className={cn('h-4 w-4', dashboardData.overview.monthlyGrowth >= 0 ? 'text-green-500' : 'text-red-500')} />
                  <span className={cn('text-sm font-medium', dashboardData.overview.monthlyGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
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
              <div className="space-y-4">
                {recentAnalyses.map((analysis) => (
                  <Link
                    key={analysis.id}
                    to={`/analyze/${analysis.id}`}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors group"
                  >
                    <div className={cn('p-2 rounded-lg', getLanguageColor(analysis.language))}>
                      <FileCode className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-dark-900 dark:text-dark-100 truncate">
                          {analysis.framework ? `${analysis.framework} ` : ''}{analysis.language}
                        </span>
                        {analysis.framework && (
                          <Badge variant="outline" size="sm">{analysis.framework}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-dark-500 dark:text-dark-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatRelativeTime(analysis.created_at)}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', getComplexityColor(analysis.complexity_time))}>
                          {analysis.complexity_time}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-dark-400 group-hover:text-primary-600 transition-colors" />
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {dashboardData?.aiUsage?.totalRequests || 0}
                </p>
                <p className="text-sm text-dark-600 dark:text-dark-400 mt-1">Total AI Requests</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-green-50 dark:bg-green-900/20">
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {dashboardData?.aiUsage?.averagePerAnalysis || 0}
                </p>
                <p className="text-sm text-dark-600 dark:text-dark-400 mt-1">Avg per Analysis</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20">
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {dashboardData?.overview?.favoriteLanguage || 'N/A'}
                </p>
                <p className="text-sm text-dark-600 dark:text-dark-400 mt-1">Favorite Language</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20">
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                  {dashboardData?.overview?.totalAnalyses || 0}
                </p>
                <p className="text-sm text-dark-600 dark:text-dark-400 mt-1">Code Snippets</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Quick Actions" />
          <CardContent>
            <div className="space-y-3">
              <Link to="/analyze" className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<Plus className="h-4 w-4" />}>
                  New Analysis
                </Button>
              </Link>
              <Link to="/history" className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<Search className="h-4 w-4" />}>
                  Browse History
                </Button>
              </Link>
              <Link to="/history" className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<Filter className="h-4 w-4" />}>
                  Filter & Search
                </Button>
              </Link>
              <Link to="/profile?tab=security" className="block">
                <Button variant="outline" className="w-full justify-start" leftIcon={<Settings className="h-4 w-4" />}>
                  Settings
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}