import { useState } from 'react';
import { FileCode } from 'lucide-react';
import { cn, getLanguageColor, getLanguageIconUrl } from '../../utils/helpers';

const sizes = {
  sm: { box: 'h-9 w-9', icon: 'h-4 w-4' },
  md: { box: 'h-12 w-12', icon: 'h-6 w-6' },
  lg: { box: 'h-14 w-14', icon: 'h-7 w-7' },
};

export function LanguageLogo({ language, framework, size = 'md', className = '' }) {
  const [errored, setErrored] = useState(false);
  const iconUrl = getLanguageIconUrl(language, framework);
  const { box, icon } = sizes[size] || sizes.md;

  if (!iconUrl || errored) {
    return (
      <div className={cn('flex items-center justify-center shrink-0 rounded-xl', box, getLanguageColor(language), className)}>
        <FileCode className={icon} />
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center shrink-0 rounded-xl bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 p-2', box, className)}>
      <img
        src={iconUrl}
        alt={`${framework || language} logo`}
        className="h-full w-full object-contain"
        onError={() => setErrored(true)}
      />
    </div>
  );
}

export default LanguageLogo;
