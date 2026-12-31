import { useCallback, useEffect, useRef, useState } from 'react';

interface ShakeOptions {
  enabled: boolean;
  threshold?: number;
  onShake: () => void;
}

export function useShakeToUnseal({ enabled, threshold = 16, onShake }: ShakeOptions) {
  const [motionSupported, setMotionSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  const lastTriggerRef = useRef(0);
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const supported = 'DeviceMotionEvent' in window;
    setMotionSupported(supported);
    if (supported) {
      const DME = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      setNeedsPermission(typeof DME.requestPermission === 'function');
    }
  }, []);

  const enableMotion = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return false;
    const DME = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DME.requestPermission === 'function') {
      try {
        const res = await DME.requestPermission();
        if (res === 'granted') {
          setNeedsPermission(false);
          setListening(true);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    }
    setListening(true);
    return true;
  }, []);

  useEffect(() => {
    if (!enabled || !motionSupported) return;
    if (needsPermission && !listening) return;

    setListening(true);
    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const magnitude = Math.sqrt(
        (acc.x ?? 0) * (acc.x ?? 0) +
          (acc.y ?? 0) * (acc.y ?? 0) +
          (acc.z ?? 0) * (acc.z ?? 0),
      );
      const now = Date.now();
      if (magnitude > threshold && now - lastTriggerRef.current > 1200) {
        lastTriggerRef.current = now;
        onShakeRef.current();
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [enabled, motionSupported, needsPermission, listening, threshold]);

  return {
    motionSupported,
    listening,
    needsPermission,
    enableMotion,
  };
}
