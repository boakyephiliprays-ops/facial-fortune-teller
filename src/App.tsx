import { useCallback, useEffect, useState } from 'react';
import { AnalysisScreen } from './components/AnalysisScreen';
import { FaceScanScreen, type CapturedPortrait } from './components/FaceScanScreen';
import { HomeScreen } from './components/HomeScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { DEFAULT_READINGS } from './constants/readings';
import type { FaceReading, ScreenView } from './types/reading';

const STORAGE_KEY = 'vesper_saved_readings_v1';

function loadInitialReadings(): FaceReading[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_READINGS;
    const parsed = JSON.parse(raw) as FaceReading[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors and use defaults
  }
  return DEFAULT_READINGS;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('home');
  const [savedReadings, setSavedReadings] = useState<FaceReading[]>(loadInitialReadings);
  const [activePortrait, setActivePortrait] = useState<CapturedPortrait | null>(null);
  const [activeReading, setActiveReading] = useState<FaceReading | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedReadings));
    } catch {
      // Ignore quota errors (e.g., large base64 thumbnails)
    }
  }, [savedReadings]);

  const handleUploadPhoto = useCallback((dataUrl: string, mimeType: string) => {
    setActivePortrait({
      previewUrl: dataUrl,
      imageBase64: dataUrl,
      mimeType,
    });
    setScreen('analysis');
  }, []);

  const handleCapturePortrait = useCallback((portrait: CapturedPortrait) => {
    setActivePortrait(portrait);
    setScreen('analysis');
  }, []);

  const handleAnalysisComplete = useCallback((reading: FaceReading) => {
    setActiveReading(reading);
    setScreen('results');
  }, []);

  const handleSelectReading = useCallback((reading: FaceReading) => {
    setActiveReading(reading);
    setScreen('results');
  }, []);

  const handleToggleSave = useCallback((reading: FaceReading) => {
    setSavedReadings((prev) => {
      const exists = prev.some((item) => item.id === reading.id);
      if (exists) {
        return prev.filter((item) => item.id !== reading.id);
      }
      return [reading, ...prev];
    });
  }, []);

  const isCurrentReadingSaved = activeReading
    ? savedReadings.some((item) => item.id === activeReading.id)
    : false;

  return (
    <div className="min-h-screen w-full bg-surface-container-lowest md:bg-[radial-gradient(ellipse_at_top,_rgba(148,125,255,0.12),_#0F0D15_65%)] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-surface shadow-2xl sm:border-x sm:border-outline-variant/25 flex flex-col">
        {screen === 'home' && (
          <HomeScreen
            readings={savedReadings}
            onStartScan={() => setScreen('scan')}
            onUploadPhoto={handleUploadPhoto}
            onSelectReading={handleSelectReading}
          />
        )}

        {screen === 'scan' && (
          <FaceScanScreen
            onClose={() => setScreen('home')}
            onCapture={handleCapturePortrait}
          />
        )}

        {screen === 'analysis' && activePortrait && (
          <AnalysisScreen
            portrait={activePortrait}
            onCancel={() => setScreen('home')}
            onComplete={handleAnalysisComplete}
          />
        )}

        {screen === 'results' && activeReading && (
          <ResultsScreen
            reading={activeReading}
            isSaved={isCurrentReadingSaved}
            onBack={() => setScreen('home')}
            onToggleSave={handleToggleSave}
            onScanAgain={() => setScreen('scan')}
          />
        )}
      </div>
    </div>
  );
}
