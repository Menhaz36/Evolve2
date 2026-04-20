import { useState, useEffect, useRef } from 'react';
import { Pedometer } from 'expo-sensors';
import { Platform, AppState, PermissionsAndroid } from 'react-native';

export interface StepData {
  todaySteps: number;
  weeklySteps: number[];   // Mon–Sun
  hourlySteps: number[];   // last 12 hours
  isAvailable: boolean;
  isLoading: boolean;
  error: string | null;
}

function getStartOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getStartOfWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Wraps any promise with a timeout — resolves with fallback value if it takes too long
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>(resolve => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export function useStepCounter(): StepData {
  const [todaySteps, setTodaySteps] = useState(0);
  const [weeklySteps, setWeeklySteps] = useState<number[]>(Array(7).fill(0));
  const [hourlySteps, setHourlySteps] = useState<number[]>(Array(12).fill(0));
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const subscriptionRef = useRef<any>(null);

  const fetchTodaySteps = async () => {
    const start = getStartOfDay(new Date());
    const end = new Date();
    try {
      // ✅ 5s timeout per fetch — won't hang forever
      const result = await withTimeout(
        Pedometer.getStepCountAsync(start, end),
        5000,
        { steps: 0 }
      );
      setTodaySteps(result.steps);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const fetchWeeklySteps = async () => {
    const monday = getStartOfWeek();
    const weekly: number[] = [];

    for (let i = 0; i < 7; i++) {
      const start = new Date(monday);
      start.setDate(monday.getDate() + i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);

      if (start > new Date()) {
        weekly.push(0);
        continue;
      }

      try {
        const result = await withTimeout(
          Pedometer.getStepCountAsync(start, end),
          5000,
          { steps: 0 }
        );
        weekly.push(result.steps);
      } catch {
        weekly.push(0);
      }
    }
    setWeeklySteps(weekly);
  };

  const fetchHourlySteps = async () => {
    const now = new Date();
    const startHour = new Date(now);
    startHour.setHours(now.getHours() - 11, 0, 0, 0);

    const hourly: number[] = [];

    for (let i = 0; i < 12; i++) {
      const start = new Date(startHour);
      start.setHours(startHour.getHours() + i, 0, 0, 0);
      const end = new Date(start);
      end.setHours(start.getHours(), 59, 59, 999);

      if (start > now) {
        hourly.push(0);
        continue;
      }

      try {
        const result = await withTimeout(
          Pedometer.getStepCountAsync(start, end),
          5000,
          { steps: 0 }
        );
        hourly.push(result.steps);
      } catch {
        hourly.push(0);
      }
    }
    setHourlySteps(hourly);
  };

  const subscribeToLiveUpdates = () => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = Pedometer.watchStepCount(() => {
      fetchTodaySteps();
    });
  };

  useEffect(() => {
    let mounted = true;

    // ✅ Safety net: no matter what happens, stop loading after 10 seconds
    const globalTimeout = setTimeout(() => {
      if (mounted) {
        setIsLoading(false);
        setError(prev => prev ?? 'Step data took too long to load');
      }
    }, 10000);

    const init = async () => {
      try {
        if (Platform.OS === 'android') {
          // ✅ Timeout the permission request itself (8s max)
          const granted = await withTimeout(
            PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION,
              {
                title: 'Step Counter Permission',
                message: 'This app needs access to your step counter to track your activity.',
                buttonPositive: 'Allow',
              }
            ),
            8000,
            PermissionsAndroid.RESULTS.DENIED
          );

          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            if (mounted) {
              setError('Step counter permission denied');
              setIsLoading(false);
            }
            return;
          }
        }

        const available = await withTimeout(
          Pedometer.isAvailableAsync(),
          5000,
          false
        );

        if (!mounted) return;
        setIsAvailable(available);

        if (!available) {
          setError('Pedometer not available on this device');
          setIsLoading(false);
          return;
        }

        await Promise.all([
          fetchTodaySteps(),
          fetchWeeklySteps(),
          fetchHourlySteps(),
        ]);

        subscribeToLiveUpdates();
      } catch (e: any) {
        if (mounted) setError(e.message);
      } finally {
        clearTimeout(globalTimeout); // ✅ clear safety net if init finished normally
        if (mounted) setIsLoading(false);
      }
    };

    init();

    const appStateSub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        fetchTodaySteps();
        fetchHourlySteps();
      }
    });

    const interval = setInterval(() => {
      fetchTodaySteps();
      fetchHourlySteps();
    }, 5 * 60 * 1000);

    return () => {
      mounted = false;
      clearTimeout(globalTimeout);
      subscriptionRef.current?.remove();
      appStateSub.remove();
      clearInterval(interval);
    };
  }, []);

  return { todaySteps, weeklySteps, hourlySteps, isAvailable, isLoading, error };
}