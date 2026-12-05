import { useCallback, useEffect, useRef, useState } from 'react';

export type MicStatus =
  | 'idle'
  | 'requesting'
  | 'calibrating'
  | 'listening'
  | 'detected'
  | 'denied'
  | 'unsupported'
  | 'timeout'
  | 'error';

interface UseCandleBlowDetectorOptions {
  onBlowDetected: () => void;
}

export function useCandleBlowDetector({ onBlowDetected }: UseCandleBlowDetectorOptions) {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [breathLevel, setBreathLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const detectedRef = useRef(false);

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setBreathLevel(0);
  }, []);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const stopListening = useCallback(() => {
    cleanup();
    if (!detectedRef.current) {
      setStatus('idle');
    }
  }, [cleanup]);

  const startListening = useCallback(async () => {
    cleanup();
    detectedRef.current = false;
    setErrorMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setStatus('unsupported');
      setErrorMessage(
        'Microphone listening is not supported in this browser. You can tap the button below to blow out the candles.'
      );
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      setStatus('unsupported');
      setErrorMessage(
        'Audio detection is unavailable on this device. Please tap the button below to blow out the candles.'
      );
      return;
    }

    setStatus('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      streamRef.current = stream;

      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.35;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      const calibrationSamples: number[] = [];
      const calibrationStart = performance.now();
      let baseline = 0.02;
      let sustainedFrames = 0;
      let listeningNotified = false;

      setStatus('calibrating');

      timeoutRef.current = window.setTimeout(() => {
        if (!detectedRef.current) {
          cleanup();
          setStatus('timeout');
          setErrorMessage(
            "I didn't quite catch a breath — feel free to try again or tap the candles below."
          );
        }
      }, 22000);

      const analyze = () => {
        if (detectedRef.current || !streamRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const normalized = (timeData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / timeData.length);
        const elapsed = performance.now() - calibrationStart;

        if (elapsed < 450) {
          calibrationSamples.push(rms);
          rafRef.current = window.requestAnimationFrame(analyze);
          return;
        }

        if (!listeningNotified) {
          if (calibrationSamples.length > 0) {
            const avg =
              calibrationSamples.reduce((acc, v) => acc + v, 0) / calibrationSamples.length;
            baseline = Math.min(0.14, Math.max(0.015, avg));
          }
          listeningNotified = true;
          setStatus('listening');
        }

        // Dynamic threshold above ambient baseline
        const triggerThreshold = Math.max(0.075, baseline * 2.6 + 0.04);
        const visualLevel = Math.min(1, Math.max(0, (rms - baseline) / (triggerThreshold * 1.1)));
        setBreathLevel(visualLevel);

        if (rms >= triggerThreshold) {
          sustainedFrames += 1;
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1);
        }

        // Require ~12 frames (~200ms) of sustained airflow
        if (sustainedFrames >= 11) {
          detectedRef.current = true;
          setStatus('detected');
          cleanup();
          onBlowDetected();
          return;
        }

        rafRef.current = window.requestAnimationFrame(analyze);
      };

      rafRef.current = window.requestAnimationFrame(analyze);
    } catch (err) {
      cleanup();
      if (
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
      ) {
        setStatus('denied');
        setErrorMessage(
          'Microphone access was declined. No worries at all — you can tap the button below to blow out the candles.'
        );
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setStatus('error');
        setErrorMessage(
          'No microphone was found on this device. Please tap the button below to blow out the candles.'
        );
      } else {
        setStatus('error');
        setErrorMessage(
          'Could not start microphone listening. You can still tap the button below to blow out the candles.'
        );
      }
    }
  }, [cleanup, onBlowDetected]);

  return {
    status,
    breathLevel,
    errorMessage,
    startListening,
    stopListening,
  };
}
