import { useRef, type ChangeEvent } from 'react';
import { HOME_CELESTIAL_HERO_URL } from '../constants/readings';
import type { FaceReading } from '../types/reading';
import { SafeImage } from './SafeImage';

interface HomeScreenProps {
  readings: FaceReading[];
  onStartScan: () => void;
  onUploadPhoto: (dataUrl: string, mimeType: string) => void;
  onSelectReading: (reading: FaceReading) => void;
}

export function HomeScreen({
  readings,
  onStartScan,
  onUploadPhoto,
  onSelectReading,
}: HomeScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto(reader.result, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface w-full">
      {/* Top Header */}
      <header className="flex items-center justify-between px-page-margin pt-gutter-lg pb-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-secondary text-[22px]" aria-hidden="true">
            auto_awesome
          </span>
          <span className="font-headline text-headline-md text-on-surface whitespace-nowrap">
            Vesper
          </span>
        </div>
        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap shrink-0"
        >
          <span>{todayLabel}</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-gutter-xl px-page-margin py-gutter-md">
        {/* Welcoming Hero Area */}
        <section aria-label="Face Reading Start" className="flex flex-col gap-gutter-lg">
          <div className="relative overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container">
            <SafeImage
              src={HOME_CELESTIAL_HERO_URL}
              alt="Celestial moon phases and constellation lines"
              className="w-full h-48 object-cover"
              fallbackIcon="nights_stay"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/60 to-transparent pointer-events-none" />
            <div className="relative -mt-12 px-gutter-lg pb-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-secondary tracking-wider">
                PHYSIOGNOMY &amp; AURA
              </span>
              <h1 className="font-display text-display-lg-mobile text-on-surface text-balance">
                Read the story written in your features
              </h1>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                A quiet three-second scan reveals your daily energy, career momentum, and personal outlook.
              </p>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={onStartScan}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg transition-all duration-state-change ease-state-change hover:bg-primary-container hover:text-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                face
              </span>
              <span className="whitespace-nowrap">Scan My Face</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg transition-all duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden="true">
                photo_library
              </span>
              <span className="whitespace-nowrap">Upload a Photo</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload portrait photo"
            />
          </div>
        </section>

        {/* Recent & Daily Readings Preview */}
        <section aria-label="Recent Readings" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">
              Recent &amp; Daily Readings
            </h2>
            <span className="font-mono text-mono-sm text-outline tabular-nums">
              {readings.length} SAVED
            </span>
          </div>

          <div className="grid grid-cols-1 gap-gutter-sm">
            {readings.map((reading, index) => {
              const isPrimaryCard = reading.isDailyForecast || index === 0;
              return (
                <button
                  key={reading.id}
                  type="button"
                  onClick={() => onSelectReading(reading)}
                  className="w-full text-left flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40 transition-colors duration-state-change ease-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isPrimaryCard
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container-high text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {reading.iconName || (isPrimaryCard ? 'wb_twilight' : 'history')}
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-title text-title-md text-on-surface truncate">
                        {reading.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant tabular-nums truncate">
                        {reading.subtitle ||
                          `${reading.dateLabel} • ${reading.outlook.career.score}% Career Alignment`}
                      </p>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-on-surface-variant shrink-0 text-[22px]"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Subtle Privacy Note Footer */}
      <footer className="px-page-margin py-gutter-lg text-center">
        <p className="font-body text-body-md text-outline">
          Photos are analyzed privately and never stored without your permission.
        </p>
      </footer>
    </div>
  );
}
