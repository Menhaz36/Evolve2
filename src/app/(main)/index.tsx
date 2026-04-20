// src/app/(main)/index.tsx
// src/app/(main)/index.tsx
import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, Dimensions, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../Context/AuthContext';
import { useStepCounter } from '../../hooks/useStepCounter';
import { useUserProfile } from '../../hooks/useUserProfile';
import NameSetupModal from '../../components/NameSetupModal';

const { width } = Dimensions.get('window');
const CARD = width - 48;

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// Generate hour labels for the last 12 hours
function getHourLabels(): string[] {
  const now = new Date();
  const labels: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const h = new Date(now);
    h.setHours(now.getHours() - i);
    const hour = h.getHours();
    labels.push(hour === 0 ? '12a' : hour < 12 ? `${hour}a` : hour === 12 ? '12p' : `${hour - 12}p`);
  }
  return labels;
}


// ─── Ring Component ──────────────────────────────────────────────────────────
function RingProgress({ progress, steps }: { progress: number; steps: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const SIZE = 180;
  const STROKE = 12;
  const R = (SIZE - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: progress,
      duration: 1400,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const dashOffset = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRC, 0],
  });

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background circle via View trick */}
      <View style={{
        position: 'absolute',
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        borderWidth: STROKE,
        borderColor: '#1e1e1e',
      }} />
      {/* Fake arc using border gradient trick */}
      <View style={{
        position: 'absolute',
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        borderWidth: STROKE,
        borderColor: 'transparent',
        borderTopColor: '#c9a96e',
        borderRightColor: progress > 0.25 ? '#c9a96e' : 'transparent',
        borderBottomColor: progress > 0.5 ? '#c9a96e' : 'transparent',
        borderLeftColor: progress > 0.75 ? '#c9a96e' : 'transparent',
        transform: [{ rotate: '-90deg' }],
        opacity: 0.3,
      }} />
      {/* Center text */}
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.ringSteps}>{steps.toLocaleString()}</Text>
        <Text style={styles.ringLabel}>steps today</Text>
        <Text style={styles.ringPct}>{Math.round(progress * 100)}% of goal</Text>
      </View>
    </View>
  );
}

// ─── Bar chart ───────────────────────────────────────────────────────────────
// Updated WeeklyBars — accept steps array as prop
function WeeklyBars({ steps }: { steps: number[] }) {
  const maxSteps = Math.max(...steps, 1);
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <View style={styles.barChart}>
      {steps.map((val, i) => {
        const h = (val / maxSteps) * 80;
        const isToday = i === todayIdx;
        return (
          <View key={i} style={styles.barCol}>
            <Text style={[styles.barVal, isToday && { color: '#c9a96e' }]}>
              {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
            </Text>
            <View style={[styles.barBg, { height: 80 }]}>
              <View style={[styles.barFill, {
                height: h,
                backgroundColor: isToday ? '#c9a96e' : '#2a2a2a',
              }]} />
            </View>
            <Text style={[styles.barDay, isToday && { color: '#c9a96e' }]}>{WEEK_LABELS[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}


// ─── Line Sparkline ──────────────────────────────────────────────────────────
function HourlyLine({ steps, labels, cardWidth }: {
  steps: number[]; labels: string[]; cardWidth: number;
}) {
  const W = cardWidth - 32;
  const H = 64;
  const maxH = Math.max(...steps, 1); // ✅ use steps prop, not HOURLY

  return (
    <View>
      <View style={styles.hourlyRow}>
        {labels.map((l, i) => (           // ✅ use labels prop, not HOUR_LABELS
          <Text key={i} style={styles.hourLabel}>{l}</Text>
        ))}
      </View>
      <View style={{ height: H + 8, position: 'relative' }}>
        {steps.map((v, i) => {            // ✅ use steps prop
          if (i === 0) return null;
          const x1 = ((i - 1) / (steps.length - 1)) * W;
          const x2 = (i / (steps.length - 1)) * W;
          const y1 = H - (steps[i - 1] / maxH) * H;
          const y2 = H - (v / maxH) * H;
          const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
          const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: x1,
                top: y1,
                width: len,
                height: 2,
                backgroundColor: '#c9a96e',
                opacity: 0.6,
                transform: [{ rotate: `${angle}deg` }],
              }}
            />
          );
        })}
        {steps.map((v, i) => {            // ✅ use steps prop
          const x = (i / (steps.length - 1)) * W;
          const y = H - (v / maxH) * H;
          const maxVal = Math.max(...steps);
          return (
            <View key={`dot-${i}`} style={{
              position: 'absolute',
              left: x - 3,
              top: y - 3,
              width: 6, height: 6,
              borderRadius: 3,
              backgroundColor: v === maxVal ? '#c9a96e' : '#2a2a2a',
            }} />
          );
        })}
      </View>
    </View>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ emoji, label, value, unit, color = '#c9a96e' }: {
  emoji: string; label: string; value: string; unit: string; color?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statUnit}>{unit}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { profile, updateProfile, loaded } = useUserProfile();
  const { todaySteps, weeklySteps, hourlySteps, isLoading, error } = useStepCounter();

  const GOAL_STEPS = profile.goalSteps;
  const progress = Math.min(todaySteps / GOAL_STEPS, 1);

  // Derive calories + distance from steps (rough formulas)
  const calories = Math.round(todaySteps * 0.036);        // ~0.036 kcal/step
  const distanceKm = parseFloat((todaySteps * 0.000762).toFixed(1)); // avg stride
  const activeMin = Math.round(todaySteps / 100);          // rough estimate

  const scrollY = useRef(new Animated.Value(0)).current;
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 80], outputRange: [1, 0.95], extrapolate: 'clamp',
  });

  const showNameModal = loaded && !profile.name;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning 👋';
    if (h < 17) return 'Good afternoon 👋';
    return 'Good evening 👋';
  };

  return (
    <View style={styles.root}>
      <NameSetupModal
        visible={showNameModal}
        onSave={name => updateProfile({ name })}
      />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{profile.name || 'Athlete'}</Text>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.avatarBtn}>
          <Text style={styles.avatarText}>🔥</Text>
        </TouchableOpacity>
      </Animated.View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color="#c9a96e" size="large" />
          <Text style={{ color: '#555', marginTop: 12, fontSize: 12 }}>Reading step data…</Text>
        </View>
      ) : (
        <Animated.ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}

          {/* Step Ring Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Daily Steps</Text>
              <Text style={styles.cardSub}>Goal: {GOAL_STEPS.toLocaleString()}</Text>
            </View>
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              {/* Pass real todaySteps to RingProgress */}
              <RingProgress progress={progress} steps={todaySteps} />
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` as any }]} />
            </View>
            <Text style={styles.progressText}>
              {Math.max(GOAL_STEPS - todaySteps, 0).toLocaleString()} steps to goal
            </Text>
          </View>

          {/* Stat row */}
          <View style={styles.statRow}>
            <StatCard emoji="🔥" label="Calories" value={calories.toString()} unit="kcal" />
            <StatCard emoji="📍" label="Distance" value={distanceKm.toString()} unit="km" color="#7ec8a4" />
            <StatCard emoji="⏱" label="Active" value={activeMin.toString()} unit="min" color="#7ea8c8" />
          </View>

          {/* Weekly bar chart — pass real weeklySteps */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>This Week</Text>
              <Text style={styles.cardSub}>
                avg {Math.round(weeklySteps.reduce((a, b) => a + b, 0) / 7).toLocaleString()} / day
              </Text>
            </View>
            <WeeklyBars steps={weeklySteps} />
          </View>

          {/* Hourly activity */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Hourly Activity</Text>
              <Text style={styles.cardSub}>Today</Text>
            </View>
            <HourlyLine steps={hourlySteps} labels={getHourLabels()} cardWidth={CARD} />
          </View>

          {/* ... rest of your cards (streak, zones) unchanged ... */}
          <View style={{ height: 32 }} />
        </Animated.ScrollView>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  userName: {
    fontSize: 18,
    color: '#f5f0e8',
    fontWeight: '600',
    marginTop: 2,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 20,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    color: '#f5f0e8',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  cardSub: {
    fontSize: 11,
    color: '#444',
    letterSpacing: 0.5,
  },
  // Ring
  ringSteps: {
    fontSize: 32,
    fontWeight: '700',
    color: '#f5f0e8',
    letterSpacing: -1,
  },
  ringLabel: {
    fontSize: 11,
    color: '#555',
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  ringPct: {
    fontSize: 12,
    color: '#c9a96e',
    marginTop: 4,
  },
  progressBg: {
    height: 4,
    backgroundColor: '#1e1e1e',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#c9a96e',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 11,
    color: '#444',
    marginTop: 6,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  // Stats
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    padding: 14,
    alignItems: 'center',
    gap: 2,
  },
  statEmoji: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '700', color: '#c9a96e', letterSpacing: -0.5 },
  statUnit: { fontSize: 10, color: '#555', letterSpacing: 0.5 },
  statLabel: { fontSize: 10, color: '#444', letterSpacing: 0.5, textTransform: 'uppercase' },
  // Bar chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barVal: {
    fontSize: 8,
    color: '#444',
    letterSpacing: 0.2,
  },
  barBg: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barDay: {
    fontSize: 10,
    color: '#444',
    fontWeight: '600',
  },
  // Hourly
  hourlyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  hourLabel: {
    fontSize: 8,
    color: '#333',
    letterSpacing: 0.3,
  },
  // Streak
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#130f09',
    borderColor: '#2a1f0e',
  },
  streakEmoji: { fontSize: 28 },
  streakTitle: { fontSize: 15, color: '#f5f0e8', fontWeight: '600' },
  streakSub: { fontSize: 12, color: '#7a6040', marginTop: 2 },
  streakBadge: { fontSize: 24 },
  // Zones
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  zoneLabel: {
    width: 64,
    fontSize: 11,
    color: '#555',
    letterSpacing: 0.3,
  },
  zoneBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#1e1e1e',
    borderRadius: 3,
    overflow: 'hidden',
  },
  zoneFill: {
    height: '100%',
    borderRadius: 3,
  },
  zonePct: {
    width: 32,
    fontSize: 11,
    textAlign: 'right',
    fontWeight: '600',
  },
errorBanner: {
    backgroundColor: '#1a0a0a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a1515',
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    color: '#e07b7b',
    letterSpacing: 0.3,
  },
});