import { useState, useEffect } from 'react';

// Mirrors the analytical dimensions the backend actually asks Gemini/OpenAI
// for (see server/src/services/analysisService.js's ANALYSIS_PROMPT), so the
// wait feels like a real pipeline rather than a generic spinner.
const STAGES = [
  'Reading your code…',
  'Detecting language & framework…',
  'Mapping the logic…',
  'Scanning for bugs…',
  'Checking for security issues…',
  'Estimating time & space complexity…',
  'Drafting optimization ideas…',
  'Writing up the explanation…',
];

export function AnalyzingState({ code = '', language }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStageIndex((i) => (i + 1) % STAGES.length);
    }, 1800);
    const clock = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => {
      clearInterval(stageTimer);
      clearInterval(clock);
    };
  }, []);

  const lineCount = code ? code.split('\n').filter(Boolean).length : 0;
  const languageLabel = language && language !== 'auto' ? language : 'code';

  return (
    <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center" role="status" aria-live="polite">
      {/* Glowing orb */}
      <div className="relative h-28 w-28 sm:h-32 sm:w-32 mb-8">
        <div className="absolute inset-0 rounded-full bg-primary-500/30 blur-2xl motion-safe:animate-orb-pulse" />
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-primary-400 border-r-primary-400/60 motion-safe:animate-spin-slow" />
        <div className="absolute inset-5 rounded-full border-2 border-transparent border-b-primary-300 border-l-primary-300/50 motion-safe:animate-spin-reverse-slow" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-3.5 w-3.5 rounded-full bg-primary-500 motion-safe:animate-orb-pulse" />
        </div>
      </div>

      <p key={stageIndex} className="text-base sm:text-lg font-medium text-dark-900 dark:text-dark-100 motion-safe:animate-fade-in">
        {STAGES[stageIndex]}
      </p>
      <p className="text-sm text-dark-500 dark:text-dark-400 mt-1.5">
        {lineCount > 0 ? `Scanning ${lineCount} line${lineCount === 1 ? '' : 's'} of ${languageLabel}` : 'Working…'} · {elapsed}s elapsed
      </p>

      {/* Indeterminate progress bar */}
      <div className="w-full max-w-xs h-1.5 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden mt-6">
        <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400 motion-safe:animate-shimmer" />
      </div>

      <p className="text-xs text-dark-400 dark:text-dark-500 mt-6 max-w-xs">
        This usually takes 5–15 seconds. Hang tight while the AI reads through your code.
      </p>
    </div>
  );
}

export default AnalyzingState;
