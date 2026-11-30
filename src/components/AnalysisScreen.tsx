import { useEffect, useState } from 'react';
import type { FaceReading } from '../types/reading';
import type { CapturedPortrait } from './FaceScanScreen';
import { SafeImage } from './SafeImage';

interface AnalysisScreenProps {
  portrait: CapturedPortrait;
  onCancel: () => void;
  onComplete: (reading: FaceReading) => void;
}

export function AnalysisScreen({
  portrait,
  onCancel,
  onComplete,
}: AnalysisScreenProps) {
  const [progress, setProgress] = useState(14);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    setErrorMessage(null);
    setProgress(16);

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 6 : prev < 75 ? 3 : 1.2;
        return Math.min(88, Number((prev + step).toFixed(1)));
      });
    }, 180);

    async function runAnalysis() {
      try {
        const resp = await fetch('/api/analyze-face', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            imageBase64: portrait.imageBase64,
            mimeType: portrait.mimeType,
            useSamplePortrait: portrait.useSamplePortrait,
          }),
        });

        const payload = (await resp.json().catch(() => ({}))) as {
          reading?: Omit<FaceReading, 'portraitUrl'>;
          error?: string;
        };

        if (!resp.ok || !payload.reading) {
          throw new Error(
            payload.error || 'Unable to read facial harmony right now. Please try again.'
          );
        }

        if (!isMounted) return;
        window.clearInterval(progressTimer);
        setProgress(100);

        window.setTimeout(() => {
          if (!isMounted) return;
          onComplete({
            ...payload.reading!,
            portraitUrl: portrait.previewUrl,
            iconName: 'auto_awesome',
          });
        }, 420);
      } catch (err) {
        if (controller.signal.aborted || !isMounted) return;
        window.clearInterval(progressTimer);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to complete analysis. Please try another portrait.'
        );
      }
    }

    runAnalysis();

    return () => {
      isMounted = false;
      window.clearInterval(progressTimer);
      controller.abort();
    };
  }, [portrait, attempt, onComplete]);

  const roundedProgress = Math.round(progress);
  const landmarksMapped = Math.min(42, Math.max(8, Math.round((progress / 68) * 42)));
  const proportionsDone = progress >= 45;
  const ringCircumference = 666;
  const ringOffset = Math.max(0, ringCircumference - (ringCircumference * progress) / 100);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface w-full px-page-margin py-gutter-lg">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel analysis"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
            close
          </span>
        </button>

        <span className="font-mono text-mono-sm text-secondary tabular-nums">
          {errorMessage ? 'ANALYSIS PAUSED' : `ANALYZING • ${roundedProgress}%`}
        </span>

        <div className="w-11" />
      </header>

      {/* Atmospheric Center Visual & Progress */}
      <main className="flex-1 flex flex-col items-center justify-center gap-gutter-xl py-gutter-xl">
        {/* Portrait Ring */}
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg viewBox="0 0 224 224" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <circle
              cx="112"
              cy="112"
              r="106"
              stroke="#484554"
              strokeWidth="2"
              fill="none"
              strokeOpacity="0.5"
            />
            <circle
              cx="112"
              cy="112"
              r="106"
              stroke={errorMessage ? '#FFB4AB' : '#ECC164'}
              strokeWidth="2.5"
              fill="none"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform="rotate(-90 112 112)"
              className="transition-all duration-300 ease-out"
            />
            <circle
              cx="112"
              cy="112"
              r="94"
              stroke="#CABEFF"
              strokeWidth="1"
              fill="none"
              strokeOpacity="0.4"
              strokeDasharray="4 6"
            />
          </svg>

          <div className="w-40 h-40 rounded-full overflow-hidden border border-outline-variant/60 relative">
            <SafeImage
              src={portrait.previewUrl}
              alt="Captured portrait being analyzed"
              className="w-full h-full object-cover"
              fallbackIcon="face"
            />
            <div className="absolute inset-0 bg-surface-container/30 pointer-events-none" />
          </div>
        </div>

        {errorMessage ? (
          <div className="w-full max-w-xs flex flex-col items-center gap-gutter-md text-center">
            <h1 className="font-headline text-headline-lg-mobile text-on-surface text-balance">
              Could not complete scan
            </h1>
            <p className="font-body text-body-md text-error text-pretty">
              {errorMessage}
            </p>
            <div className="w-full flex flex-col gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={() => setAttempt((prev) => prev + 1)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-container hover:text-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  refresh
                </span>
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-gutter-md text-center">
            <h1 className="font-headline text-headline-lg-mobile text-on-surface text-balance">
              Reading your facial harmony
            </h1>

            <p className="font-body text-body-md text-on-surface-variant max-w-xs text-pretty">
              Mapping brow symmetry, eye expression, and jawline balance to compose your forecast.
            </p>

            {/* Smooth Progress Indicator */}
            <div className="w-full max-w-xs flex flex-col gap-gutter-sm pt-gutter-sm">
              <div
                role="progressbar"
                aria-valuenow={roundedProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Face reading progress"
                className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${roundedProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-mono-sm text-outline tabular-nums">
                <span>LANDMARKS: {landmarksMapped}/42</span>
                <span>{roundedProgress >= 100 ? 'READY' : 'AURA SYNTHESIS'}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Calm Step Checklist */}
      <footer className="flex flex-col gap-gutter-sm p-gutter-md rounded-lg bg-surface-container border border-outline-variant/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span
              className={`material-symbols-outlined text-[20px] ${
                proportionsDone ? 'text-secondary' : 'text-primary'
              }`}
              aria-hidden="true"
            >
              {proportionsDone ? 'check_circle' : 'center_focus_strong'}
            </span>
            <span className="font-body text-body-md text-on-surface">
              Facial proportions mapped
            </span>
          </div>
          <span
            className={`font-mono text-mono-sm ${
              proportionsDone ? 'text-secondary' : 'text-primary'
            }`}
          >
            {proportionsDone ? 'DONE' : 'ACTIVE'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span
              className={`material-symbols-outlined text-[20px] ${
                roundedProgress >= 100
                  ? 'text-secondary'
                  : proportionsDone
                    ? 'text-primary'
                    : 'text-outline'
              }`}
              aria-hidden="true"
            >
              {roundedProgress >= 100 ? 'check_circle' : 'auto_awesome'}
            </span>
            <span className="font-body text-body-md text-on-surface">
              Composing future insights
            </span>
          </div>
          <span
            className={`font-mono text-mono-sm ${
              roundedProgress >= 100
                ? 'text-secondary'
                : proportionsDone
                  ? 'text-primary'
                  : 'text-outline'
            }`}
          >
            {roundedProgress >= 100 ? 'DONE' : proportionsDone ? 'ACTIVE' : 'QUEUED'}
          </span>
        </div>
      </footer>
    </div>
  );
}
