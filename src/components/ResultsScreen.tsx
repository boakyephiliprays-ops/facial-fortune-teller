import { useState } from 'react';
import type { FaceReading } from '../types/reading';
import { SafeImage } from './SafeImage';

interface ResultsScreenProps {
  reading: FaceReading;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (reading: FaceReading) => void;
  onScanAgain: () => void;
}

export function ResultsScreen({
  reading,
  isSaved,
  onBack,
  onToggleSave,
  onScanAgain,
}: ResultsScreenProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleSave = () => {
    onToggleSave(reading);
    showToast(isSaved ? 'Removed from saved readings' : 'Reading saved to your journal');
  };

  const handleShare = async () => {
    const shareText = [
      `Vesper Aura Reading — ${reading.auraSignature} (${reading.dateLabel})`,
      reading.headline,
      reading.summary,
      `Career & Wealth: ${reading.outlook.career.score}% · Love & Relationships: ${reading.outlook.love.score}% · Health & Energy: ${reading.outlook.health.score}%`,
    ].join('\n\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Vesper — ${reading.headline}`,
          text: shareText,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Reading copied to clipboard');
    } catch {
      showToast('Ready to share your reading');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface w-full relative">
      {/* Contextual Header */}
      <header className="flex items-center justify-between px-page-margin pt-gutter-lg pb-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <span className="font-title text-title-md text-on-surface">
          Your Reading
        </span>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Share reading"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
            ios_share
          </span>
        </button>
      </header>

      {/* Inline Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-surface-container-highest border border-outline-variant text-on-surface font-label text-label-sm shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Scrollable Results Content */}
      <main className="flex-1 flex flex-col gap-gutter-xl px-page-margin py-gutter-md">
        {/* Summary Aura Card */}
        <section aria-label="Aura Summary">
          <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-xl bg-surface-container-high border border-outline-variant/60">
            <header className="flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <SafeImage
                  src={reading.portraitUrl}
                  alt="Your scanned portrait"
                  className="w-12 h-12 rounded-full object-cover border border-secondary/60 shrink-0"
                  fallbackIcon="face"
                />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-secondary uppercase">
                    AURA SIGNATURE • {reading.dateLabel}
                  </span>
                  <span
                    role="status"
                    className="self-start inline-flex items-center gap-gutter-xs px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap"
                  >
                    <span>{reading.auraSignature}</span>
                  </span>
                </div>
              </div>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <h1 className="font-headline text-headline-lg-mobile text-on-surface text-balance">
                {reading.headline}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {reading.summary}
              </p>
            </div>
          </article>
        </section>

        {/* Categorized Prediction Cards */}
        <section aria-label="Future Predictions" className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">
            Your Outlook
          </h2>

          <div className="grid grid-cols-1 gap-gutter-md">
            {/* Career & Wealth */}
            <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container border border-outline-variant/40">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    trending_up
                  </span>
                  <h3 className="font-title text-title-md text-on-surface">
                    Career &amp; Wealth
                  </h3>
                </div>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  {reading.outlook.career.score}%
                </span>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {reading.outlook.career.prediction}
              </p>
            </article>

            {/* Love & Relationships */}
            <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container border border-outline-variant/40">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                    favorite
                  </span>
                  <h3 className="font-title text-title-md text-on-surface">
                    Love &amp; Relationships
                  </h3>
                </div>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {reading.outlook.love.score}%
                </span>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {reading.outlook.love.prediction}
              </p>
            </article>

            {/* Health & Energy */}
            <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container border border-outline-variant/40">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    spa
                  </span>
                  <h3 className="font-title text-title-md text-on-surface">
                    Health &amp; Energy
                  </h3>
                </div>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  {reading.outlook.health.score}%
                </span>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {reading.outlook.health.prediction}
              </p>
            </article>
          </div>
        </section>

        {/* Key Facial Traits Breakdown */}
        <section aria-label="Key Facial Traits" className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">
            Key Facial Traits
          </h2>

          <div className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container-low border border-outline-variant/40">
            <div className="flex items-start gap-gutter-md pb-gutter-sm border-b border-outline-variant/30">
              <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5 shrink-0" aria-hidden="true">
                visibility
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">Eyes</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {reading.traits.eyes}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md py-gutter-sm border-b border-outline-variant/30">
              <span className="material-symbols-outlined text-[20px] text-primary mt-0.5 shrink-0" aria-hidden="true">
                horizontal_rule
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">Brow</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {reading.traits.brow}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md pt-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5 shrink-0" aria-hidden="true">
                sentiment_satisfied
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">Jawline</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {reading.traits.jawline}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Action Bar */}
      <footer className="px-page-margin py-gutter-lg border-t border-outline-variant/30 bg-surface flex flex-col gap-gutter-sm">
        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={handleSave}
            className={`min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-3 rounded-full border font-label text-label-lg transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer ${
              isSaved
                ? 'bg-secondary-container border-secondary/50 text-on-secondary-container'
                : 'bg-surface-container-high border-outline-variant text-on-surface hover:bg-surface-bright'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isSaved ? 'bookmark_added' : 'bookmark'}
            </span>
            <span className="whitespace-nowrap">{isSaved ? 'Saved' : 'Save Reading'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-3 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg transition-all duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              share
            </span>
            <span className="whitespace-nowrap">Share</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onScanAgain}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg transition-all duration-state-change ease-state-change hover:bg-primary-container hover:text-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            refresh
          </span>
          <span className="whitespace-nowrap">Scan Again</span>
        </button>
      </footer>
    </div>
  );
}
