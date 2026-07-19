import { cn } from '../../utils/helpers';

export function Card({ children, className = '', hover = false, padding = 'p-6', ...props }) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-dark-900 rounded-xl border shadow-sm',
        'border-dark-200 dark:border-dark-700',
        hover && 'hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-200 cursor-pointer',
        padding,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', title, description, action }) {
  return (
    <div className={cn('mb-4 flex items-start justify-between', className)}>
      <div>
        {title && <h3 className="text-lg font-semibold text-dark-900 dark:text-dark-100">{title}</h3>}
        {description && <p className="mt-1 text-sm text-dark-500 dark:text-dark-400">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0 ml-4">{action}</div>}
    </div>
  );
}

export function CardContent({ children, className = '' }) {
  return <div className={cn(className)}>{children}</div>;
}

export function CardFooter({ children, className = '', divided = true }) {
  return (
    <div className={cn('mt-4 flex items-center', divided && 'border-t border-dark-200 dark:border-dark-700 pt-4', className)}>
      {children}
    </div>
  );
}

export default Card;