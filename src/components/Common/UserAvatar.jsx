import { useState } from 'react';
import { cn } from '../../utils/helpers';

const SIZES = {
  sm: { box: 'h-8 w-8', text: 'text-sm' },
  md: { box: 'h-10 w-10', text: 'text-base' },
  lg: { box: 'h-20 w-20', text: 'text-2xl' },
};

// Renders the user's avatar_url when present and loadable, falling back to
// an initials circle otherwise (missing url, or the image failing to load).
export function UserAvatar({ user, size = 'md', className = '' }) {
  const [errored, setErrored] = useState(false);
  const { box, text } = SIZES[size] || SIZES.md;
  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  if (user?.avatar_url && !errored) {
    return (
      <img
        src={user.avatar_url}
        alt={user.name || 'User avatar'}
        onError={() => setErrored(true)}
        className={cn('rounded-full object-cover flex-shrink-0', box, className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0 font-medium text-primary-700 dark:text-primary-300',
        box,
        text,
        className
      )}
    >
      {initial}
    </div>
  );
}

export default UserAvatar;
