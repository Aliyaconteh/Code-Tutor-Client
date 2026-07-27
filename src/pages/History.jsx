import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { historyService } from '../services/history';
import { analysisService } from '../services/analysis';
import toast from 'react-hot-toast';
import { Card } from '../components/Common/Card';
import { Badge } from '../components/Common/Badge';
import { Button } from '../components/Common/Button';
import { Input } from '../components/Common/Input';
import { Dropdown } from '../components/Common/Dropdown';
import { Modal } from '../components/Common/Modal';
import { LanguageLogo } from '../components/Common/LanguageLogo';
import { cn, formatRelativeTime, getComplexityColor } from '../utils/helpers';
import {
  Search,
  Filter,
  Trash2,
  Clock,
  Zap,
  Brain,
  FileCode,
  ChevronDown,
  X,
  Loader2,
  ArrowRight,
  Plus,
} from 'lucide-react';

const sortOptions = [
  { value: 'created_at', label: 'Date (Newest)' },
  { value: 'created_at_asc', label: 'Date (Oldest)' },
  { value: 'language', label: 'Language' },
  { value: 'framework', label: 'Framework' },
];

function AnalysisCard({ analysis, onView, onDelete }) {
  return (
    <Card className="p-4 flex flex-col h-full" hover>
      <div className="flex items-start gap-3">
        <LanguageLogo language={analysis.language} framework={analysis.framework} />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-dark-900 dark:text-dark-100 truncate">
            {analysis.framework ? `${analysis.framework} ` : ''}{analysis.language}
          </h3>
          <div className="flex items-center gap-2 flex-wrap mt-1">
            {analysis.framework && (
              <Badge variant="outline" size="sm">{analysis.framework}</Badge>
            )}
            {analysis.paradigm && (
              <Badge variant="outline" size="sm">{analysis.paradigm}</Badge>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="text-red-600 hover:text-red-700 shrink-0"
          aria-label="Delete analysis"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <p className="text-sm text-dark-600 dark:text-dark-400 mt-3 line-clamp-3 flex-1">
        {analysis.summary}
      </p>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-sm text-dark-500 dark:text-dark-400">
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {formatRelativeTime(analysis.created_at)}
        </span>
        <span className={cn('px-2 py-0.5 rounded text-xs', getComplexityColor(analysis.complexity_time))}>
          Time: {analysis.complexity_time}
        </span>
        <span className={cn('px-2 py-0.5 rounded text-xs', getComplexityColor(analysis.complexity_space))}>
          Space: {analysis.complexity_space}
        </span>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={onView}
        rightIcon={<ArrowRight className="h-4 w-4" />}
        className="mt-4 w-full"
      >
        View Analysis
      </Button>
    </Card>
  );
}

export default function History() {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    language: '',
    framework: '',
    sortBy: 'created_at',
    sortOrder: 'desc',
  });
  const [searchInput, setSearchInput] = useState('');
  const [frameworkInput, setFrameworkInput] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [languages, setLanguages] = useState({});
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [analysisToDelete, setAnalysisToDelete] = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: 10,
        ...filters,
        sortBy: filters.sortBy === 'created_at_asc' ? 'created_at' : filters.sortBy,
        sortOrder: filters.sortBy === 'created_at_asc' ? 'asc' : filters.sortOrder,
      };
      const data = await historyService.getHistory(params);
      setAnalyses(data.analyses);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, filters]);

  const fetchLanguages = useCallback(async () => {
    try {
      const data = await historyService.getLanguages();
      setLanguages(data.languages || {});
    } catch (error) {
      console.error('Failed to load languages');
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    fetchLanguages();
  }, [fetchHistory, fetchLanguages]);

  // Debounce the search box: typing updates `searchInput` immediately (so the
  // field feels responsive), but `filters.search` - which actually triggers a
  // fetch via fetchHistory's dependency array - only updates 300ms after the
  // user stops typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchInput }));
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, framework: frameworkInput }));
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [frameworkInput]);

  const handleSearch = (e) => {
    setSearchInput(e.target.value);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSortChange = (value) => {
    const [sortBy, sortOrder] = value.split('_');
    handleFilterChange('sortBy', sortBy || value);
    handleFilterChange('sortOrder', sortOrder || 'desc');
  };

  const handleDelete = async () => {
    if (!analysisToDelete) return;
    try {
      await analysisService.deleteAnalysis(analysisToDelete);
      toast.success('Analysis deleted');
      setDeleteModalOpen(false);
      fetchHistory();
    } catch (error) {
      toast.error('Failed to delete analysis');
    }
  };

  const handleViewAnalysis = (id) => {
    navigate(`/analyze/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">
            Analysis History
          </h1>
          <p className="text-dark-600 dark:text-dark-400 mt-1">
            Browse and manage your past code analyses
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            leftIcon={<Filter className="h-4 w-4" />}
            onClick={() => setShowAdvancedFilters(prev => !prev)}
          >
            Advanced Filters
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search analyses..."
              value={searchInput}
              onChange={handleSearch}
              className="input pl-10"
            />
          </div>
          <Dropdown
            options={[
              { value: '', label: 'All Languages' },
              ...Object.entries(languages).map(([lang]) => ({ value: lang, label: lang })),
            ]}
            value={filters.language}
            onSelect={(opt) => handleFilterChange('language', opt.value)}
            placeholder="Language"
            className="w-48"
          />
          <Dropdown
            options={sortOptions}
            value={filters.sortBy === 'created_at' && filters.sortOrder === 'asc' ? 'created_at_asc' : filters.sortBy}
            onSelect={(opt) => handleSortChange(opt.value)}
            placeholder="Sort By"
            className="w-48"
          />
        </div>
        {showAdvancedFilters && (
          <div className="mt-4 pt-4 border-t border-dark-200 dark:border-dark-700">
            <Input
              label="Framework"
              placeholder="e.g. React, Django, Spring Boot..."
              value={frameworkInput}
              onChange={(e) => setFrameworkInput(e.target.value)}
              hint="Filter analyses by detected framework"
            />
          </div>
        )}
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-dark-200 dark:bg-dark-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-dark-200 dark:bg-dark-700 rounded" />
                  <div className="h-3 w-1/2 bg-dark-200 dark:bg-dark-700 rounded" />
                </div>
              </div>
              <div className="h-3 w-full bg-dark-200 dark:bg-dark-700 rounded mt-4" />
              <div className="h-3 w-2/3 bg-dark-200 dark:bg-dark-700 rounded mt-2" />
              <div className="h-8 w-full bg-dark-200 dark:bg-dark-700 rounded mt-4" />
            </Card>
          ))}
        </div>
      ) : analyses.length === 0 ? (
        <Card className="p-12 text-center">
          <FileCode className="h-16 w-16 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-dark-900 dark:text-dark-100 mb-2">
            No analyses found
          </h3>
          <p className="text-dark-600 dark:text-dark-400 mb-6">
            {filters.search || filters.language || filters.framework ? 'Try adjusting your search or filters' : 'Start by analyzing your first piece of code'}
          </p>
          {!filters.search && !filters.language && !filters.framework && (
            <Button onClick={() => navigate('/analyze')} leftIcon={<Plus className="h-4 w-4" />}>
              Analyze Code
            </Button>
          )}
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyses.map((analysis) => (
              <AnalysisCard
                key={analysis.id}
                analysis={analysis}
                onView={() => handleViewAnalysis(analysis.id)}
                onDelete={() => { setAnalysisToDelete(analysis.id); setDeleteModalOpen(true); }}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-dark-600 dark:text-dark-400 px-4">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setAnalysisToDelete(null); }}
        title="Delete Analysis"
        description="Are you sure you want to delete this analysis? This action cannot be undone."
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => { setDeleteModalOpen(false); setAnalysisToDelete(null); }}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}