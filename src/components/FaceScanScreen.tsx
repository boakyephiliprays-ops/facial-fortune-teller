import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { SAMPLE_PORTRAIT_URL } from '../constants/readings';
import { SafeImage } from './SafeImage';

export interface CapturedPortrait {
  previewUrl: string;
  imageBase64?: string;
  mimeType: string;
  useSamplePortrait?: boolean;
}

interface FaceScanScreenProps {
  onClose: () => void;
  onCapture: (portrait: CapturedPortrait) => void;
}

export function FaceScanScreen({ onClose, onCapture }: FaceScanScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraMode, setCameraMode] = useState<'live' | 'preview'>('preview');
  const [lightingLabel, setLightingLabel] = useState<string>('LIGHTING GOOD');
  const [tipText, setTipText] = useState<string>('Keep your face centered in good lighting');

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (requestedFacing: 'user' | 'environment') => {
      stopStream();
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraMode('preview');
        setLightingLabel('LIGHTING GOOD');
        setTipText('Keep your face centered in good lighting');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1080 },
            height: { ideal: 1440 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setCameraMode('live');
        setLightingLabel('LIGHTING GOOD');
        setTipText('Keep your face centered in good lighting');
      } catch {
        setCameraMode('preview');
        setLightingLabel('LIGHTING GOOD');
        setTipText('Camera preview active — tap shutter or upload a photo');
      }
    },
    [stopStream]
  );

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stopStream();
    };
  }, [facingMode, startCamera, stopStream]);

  // Periodically sample live video luminance to keep the lighting indicator truthful
  useEffect(() => {
    if (cameraMode !== 'live') return;

    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');

    const interval = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !ctx) return;

      ctx.drawImage(video, 0, 0, 32, 32);
      const { data } = ctx.getImageData(0, 0, 32, 32);
      let totalLum = 0;
      for (let i = 0; i < data.length; i += 4) {
        totalLum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      }
      const avgLum = totalLum / (32 * 32);
      if (avgLum < 45) {
        setLightingLabel('LOW LIGHT');
      } else if (avgLum > 225) {
        setLightingLabel('BRIGHT LIGHT');
      } else {
        setLightingLabel('LIGHTING GOOD');
      }
    }, 800);

    return () => window.clearInterval(interval);
  }, [cameraMode]);

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const handleShutterClick = () => {
    if (cameraMode === 'live' && videoRef.current && videoRef.current.videoWidth > 0) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        stopStream();
        onCapture({
          previewUrl: dataUrl,
          imageBase64: dataUrl,
          mimeType: 'image/jpeg',
        });
        return;
      }
    }

    stopStream();
    onCapture({
      previewUrl: SAMPLE_PORTRAIT_URL,
      mimeType: 'image/jpeg',
      useSamplePortrait: true,
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopStream();
        onCapture({
          previewUrl: reader.result,
          imageBase64: reader.result,
          mimeType: file.type || 'image/jpeg',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-surface-container-lowest text-on-surface w-full overflow-hidden">
      {/* Full-screen Camera Viewfinder */}
      {cameraMode === 'live' ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Live camera viewfinder"
          className={`absolute inset-0 w-full h-full object-cover ${
            facingMode === 'user' ? '-scale-x-100' : ''
          }`}
        />
      ) : (
        <SafeImage
          src={SAMPLE_PORTRAIT_URL}
          alt="Camera viewfinder preview"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackIcon="face"
        />
      )}

      {/* Top & Bottom Readability Scrims */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-scrim/80 via-scrim/40 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-scrim/90 via-scrim/60 to-transparent pointer-events-none" />

      {/* Top Camera Bar */}
      <header className="relative z-10 flex items-center justify-between px-page-margin pt-gutter-lg">
        <button
          type="button"
          onClick={() => {
            stopStream();
            onClose();
          }}
          aria-label="Close camera"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
            close
          </span>
        </button>

        <div className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-surface-container-high/80 backdrop-blur-md border border-outline-variant/50">
          <span
            role="status"
            aria-label="Face aligned"
            className="inline-block w-2 h-2 rounded-full bg-secondary"
          />
          <span className="font-mono text-mono-sm text-on-surface whitespace-nowrap">
            {lightingLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={handleFlipCamera}
          aria-label="Flip camera"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
            flip_camera_ios
          </span>
        </button>
      </header>

      {/* Subtle Minimal Facial Alignment Guide */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-page-margin">
        <div className="relative w-64 h-80 flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 240 310" fill="none" className="w-full h-full">
            {/* Subtle oval contour */}
            <ellipse
              cx="120"
              cy="155"
              rx="94"
              ry="128"
              stroke="#ECC164"
              strokeOpacity="0.75"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            {/* Corner alignment ticks */}
            <path d="M26 70 V42 H54" stroke="#CABEFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M214 70 V42 H186" stroke="#CABEFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M26 240 V268 H54" stroke="#CABEFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M214 240 V268 H186" stroke="#CABEFF" strokeWidth="2" strokeLinecap="round" />
            {/* Light facial landmark points */}
            <circle cx="88" cy="128" r="2.5" fill="#ECC164" fillOpacity="0.9" />
            <circle cx="152" cy="128" r="2.5" fill="#ECC164" fillOpacity="0.9" />
            <circle cx="120" cy="158" r="2.5" fill="#CABEFF" fillOpacity="0.9" />
            <circle cx="96" cy="198" r="2" fill="#ECC164" fillOpacity="0.8" />
            <circle cx="144" cy="198" r="2" fill="#ECC164" fillOpacity="0.8" />
            <circle cx="120" cy="236" r="2" fill="#CABEFF" fillOpacity="0.8" />
          </svg>
        </div>
      </main>

      {/* Bottom Framing Tip & Shutter Controls */}
      <footer className="relative z-10 flex flex-col items-center gap-gutter-lg px-page-margin pb-gutter-xl">
        <div className="px-gutter-md py-gutter-sm rounded-full bg-surface-container-high/85 backdrop-blur-md border border-outline-variant/50">
          <p className="font-body text-body-md text-on-surface text-center">
            {tipText}
          </p>
        </div>

        <div className="w-full flex items-center justify-between px-gutter-md">
          {/* Upload fallback icon */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Choose photo from library"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
              photo_library
            </span>
          </button>

          {/* Primary Shutter Button */}
          <button
            type="button"
            onClick={handleShutterClick}
            aria-label="Capture face scan"
            className="w-20 h-20 rounded-full p-1.5 border-2 border-primary bg-surface-container/40 backdrop-blur-sm flex items-center justify-center transition-transform duration-state-change ease-state-change hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary active:scale-95 cursor-pointer"
          >
            <span className="w-full h-full rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px] text-on-primary" aria-hidden="true">
                auto_awesome
              </span>
            </span>
          </button>

          {/* Switch Camera Lens */}
          <button
            type="button"
            onClick={handleFlipCamera}
            aria-label="Switch camera lens"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px] text-on-surface" aria-hidden="true">
              cameraswitch
            </span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Choose photo from library"
        />
      </footer>
    </div>
  );
}
