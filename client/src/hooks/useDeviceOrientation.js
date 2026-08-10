import { useCallback, useEffect, useState } from 'react';

// Provides compass heading (0-360, 0 = North) from the device orientation sensor.
export function useDeviceOrientation() {
  const [heading, setHeading] = useState(null);
  const [supported, setSupported] = useState(true);
  const [permission, setPermission] = useState('unknown'); // unknown | granted | denied | not-required

  const handleOrientation = useCallback((event) => {
    let value = null;
    if (typeof event.webkitCompassHeading === 'number') {
      value = event.webkitCompassHeading; // iOS: already 0=North, clockwise
    } else if (event.absolute && event.alpha !== null) {
      value = 360 - event.alpha;
    } else if (event.alpha !== null) {
      value = 360 - event.alpha;
    }
    if (value !== null) setHeading(((value % 360) + 360) % 360);
  }, []);

  const requestAccess = useCallback(async () => {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const result = await DeviceOrientationEvent.requestPermission();
        setPermission(result === 'granted' ? 'granted' : 'denied');
        if (result === 'granted') {
          window.addEventListener('deviceorientation', handleOrientation, true);
        }
      } catch {
        setPermission('denied');
      }
    } else if (typeof DeviceOrientationEvent !== 'undefined') {
      setPermission('not-required');
      window.addEventListener('deviceorientationabsolute', handleOrientation, true);
      window.addEventListener('deviceorientation', handleOrientation, true);
    } else {
      setSupported(false);
    }
  }, [handleOrientation]);

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [handleOrientation]);

  return { heading, supported, permission, requestAccess };
}
