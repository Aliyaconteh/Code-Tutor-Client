import { Link } from 'react-router-dom';
import { Button } from '../components/Common/Button';
import { Code, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-primary-50/50 to-white dark:from-dark-950 dark:via-dark-900 dark:to-dark-950 px-4">
      <div className="text-center">
        <Code className="h-16 w-16 text-primary-600 dark:text-primary-400 mx-auto mb-6 opacity-50" />
        <h1 className="text-6xl font-bold text-dark-900 dark:text-dark-100 mb-4">404</h1>
        <h2 className="text-2xl font-medium text-dark-700 dark:text-dark-300 mb-4">Page Not Found</h2>
        <p className="text-dark-600 dark:text-dark-400 mb-8 max-w-md mx-auto">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/dashboard">
            <Button leftIcon={<Home className="h-4 w-4" />}>
              Go to Dashboard
            </Button>
          </Link>
          <Link to="/analyze">
            <Button variant="outline" leftIcon={<Search className="h-4 w-4" />}>
              Analyze Code
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}