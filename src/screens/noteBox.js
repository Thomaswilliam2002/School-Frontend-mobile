import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import AwesomeAlert from 'react-native-awesome-alerts';
import { API_URL } from '../config/env';
import { loadData, matiereConfig } from '../config/script';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import NoteCard from '../components/NoteCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---------------------------------------------------------------------------
//  PALETTE
// ---------------------------------------------------------------------------
const C = {
  dark: '#0B1929',
  darkCard: '#122338',
  darkCardAlt: '#1A2D45',
  accent: '#00D9A6',
  accentSoft: 'rgba(0, 217, 166, 0.10)',
  white: '#FFFFFF',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  border: 'rgba(255,255,255,0.06)',
  separator: 'rgba(255,255,255,0.04)',
  error: '#FF6B6B',
};

// ---------------------------------------------------------------------------
//  FALLBACK CONFIG
// ---------------------------------------------------------------------------
const FALLBACK_CONFIG = {
  library: 'MaterialCommunityIcons',
  icon: ['school-outline'],
  color: ['#64748B'],
  bg: '#64748B',
  size: 22,
};

// ---------------------------------------------------------------------------
//  DONNEES DE DEMO  (structure identique a l'API backend)
// ---------------------------------------------------------------------------
const DEMO_NOTES = {
  'Mathematiques': {
    1: {
      interro: { notes: [14, 12.5, 16], moyenne: 14.17 },
      devoir: { notes: [13, 15.5], somme: 28.5 },
      coeff: 5,
      moyenne: 14.56,
      moyenne_coeff: 72.8,
    },
    2: {
      interro: { notes: [11, 13, 15.5], moyenne: 13.17 },
      devoir: { notes: [12, 14], somme: 26 },
      coeff: 5,
      moyenne: 13.12,
      moyenne_coeff: 65.6,
    },
    3: {
      interro: { notes: [15, 16, 14], moyenne: 15 },
      devoir: { notes: [14.5, 16], somme: 30.5 },
      coeff: 5,
      moyenne: 15.30,
      moyenne_coeff: 76.5,
    },
  },
  'Francais': {
    1: {
      interro: { notes: [12, 10, 13.5], moyenne: 11.83 },
      devoir: { notes: [11, 12.5], somme: 23.5 },
      coeff: 4,
      moyenne: 11.78,
      moyenne_coeff: 47.12,
    },
    2: {
      interro: { notes: [13, 11.5, 14], moyenne: 12.83 },
      devoir: { notes: [12, 13], somme: 25 },
      coeff: 4,
      moyenne: 12.76,
      moyenne_coeff: 51.04,
    },
    3: {
      interro: { notes: [14, 13, 15], moyenne: 14 },
      devoir: { notes: [13.5, 14], somme: 27.5 },
      coeff: 4,
      moyenne: 14.10,
      moyenne_coeff: 56.4,
    },
  },
  'Anglais': {
    1: {
      interro: { notes: [15, 16.5, 14], moyenne: 15.17 },
      devoir: { notes: [14, 15], somme: 29 },
      coeff: 3,
      moyenne: 15.06,
      moyenne_coeff: 45.18,
    },
    2: {
      interro: { notes: [16, 15, 17], moyenne: 16 },
      devoir: { notes: [15.5, 16], somme: 31.5 },
      coeff: 3,
      moyenne: 16.10,
      moyenne_coeff: 48.3,
    },
  },
  'PCT': {
    1: {
      interro: { notes: [10, 8.5, 12], moyenne: 10.17 },
      devoir: { notes: [9, 11], somme: 20 },
      coeff: 4,
      moyenne: 10.08,
      moyenne_coeff: 40.32,
    },
    2: {
      interro: { notes: [12, 11, 13.5], moyenne: 12.17 },
      devoir: { notes: [11.5, 13], somme: 24.5 },
      coeff: 4,
      moyenne: 12.28,
      moyenne_coeff: 49.12,
    },
  },
  'SVT': {
    1: {
      interro: { notes: [13, 14.5, 12], moyenne: 13.17 },
      devoir: { notes: [12, 14], somme: 26 },
      coeff: 3,
      moyenne: 13.12,
      moyenne_coeff: 39.36,
    },
    2: {
      interro: { notes: [14, 15, 13], moyenne: 14 },
      devoir: { notes: [13.5, 15], somme: 28.5 },
      coeff: 3,
      moyenne: 14.10,
      moyenne_coeff: 42.3,
    },
  },
  'HG': {
    1: {
      interro: { notes: [11, 12, 10.5], moyenne: 11.17 },
      devoir: { notes: [10, 11.5], somme: 21.5 },
      coeff: 3,
      moyenne: 10.92,
      moyenne_coeff: 32.76,
    },
    2: {
      interro: { notes: [12.5, 13, 11], moyenne: 12.17 },
      devoir: { notes: [11, 12.5], somme: 23.5 },
      coeff: 3,
      moyenne: 12.06,
      moyenne_coeff: 36.18,
    },
  },
  'Informatique': {
    1: {
      interro: { notes: [17, 18, 16.5], moyenne: 17.17 },
      devoir: { notes: [16, 17.5], somme: 33.5 },
      coeff: 2,
      moyenne: 17.28,
      moyenne_coeff: 34.56,
    },
    2: {
      interro: { notes: [18, 17, 19], moyenne: 18 },
      devoir: { notes: [17, 18.5], somme: 35.5 },
      coeff: 2,
      moyenne: 18.10,
      moyenne_coeff: 36.2,
    },
  },
  'EPS': {
    1: {
      interro: { notes: [15, 14], moyenne: 14.5 },
      devoir: { notes: [16], somme: 16 },
      coeff: 2,
      moyenne: 15.00,
      moyenne_coeff: 30.00,
    },
  },
  'Philosophie': {
    1: {
      interro: { notes: [9, 11, 10.5], moyenne: 10.17 },
      devoir: { notes: [10, 12], somme: 22 },
      coeff: 3,
      moyenne: 10.48,
      moyenne_coeff: 31.44,
    },
    2: {
      interro: { notes: [11, 12.5, 13], moyenne: 12.17 },
      devoir: { notes: [11.5, 13], somme: 24.5 },
      coeff: 3,
      moyenne: 12.28,
      moyenne_coeff: 36.84,
    },
  },
  'Espagnol': {
    1: {
      interro: { notes: [13, 14.5, 12.5], moyenne: 13.33 },
      devoir: { notes: [12, 14], somme: 26 },
      coeff: 2,
      moyenne: 13.22,
      moyenne_coeff: 26.44,
    },
  },
};

// ---------------------------------------------------------------------------
//  PERIOD CHIP
// ---------------------------------------------------------------------------
function PeriodChip({ label, value, isActive, color, onPress, index }) {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 6,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const pressAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.92, tension: 100, friction: 8, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: Animated.multiply(scaleAnim, pressAnim) }] }}>
      <TouchableOpacity
        onPress={() => onPress(value)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={[
          styles.periodChip,
          isActive
            ? { backgroundColor: color, borderColor: color }
            : { backgroundColor: C.darkCardAlt, borderColor: C.border },
        ]}
      >
        <Text
          style={[
            styles.periodChipText,
            { color: isActive ? C.dark : C.textMuted },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  MATIERE SECTION HEADER
// ---------------------------------------------------------------------------
function MatiereSectionHeader({ matiereNom, config, index }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay: index * 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const bgColor = config.bg || FALLBACK_CONFIG.bg;
  const softBg = bgColor + '18';

  return (
    <Animated.View
      style={[
        styles.matiereSectionHeader,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
      <View style={[styles.matiereIconBubble, { backgroundColor: softBg }]}>
        {config.icon.map((iconName, idx) => (
          <Icon
            key={idx}
            name={iconName}
            size={config.size || 22}
            color={config.color[idx] || bgColor}
            style={idx > 0 ? { marginLeft: 3 } : undefined}
          />
        ))}
      </View>
      <Text style={styles.matiereTitle}>{matiereNom}</Text>
      <View style={[styles.matiereLine, { backgroundColor: bgColor + '30' }]} />
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  STATS SUMMARY
// ---------------------------------------------------------------------------
function StatsSummary({ notes, delay }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  // Calculate global stats
  let totalMoyCoeff = 0;
  let totalCoeff = 0;
  let matiereCount = 0;

  Object.values(notes).forEach((periodes) => {
    Object.values(periodes).forEach((details) => {
      if (details.moyenne_coeff && details.coeff) {
        totalMoyCoeff += details.moyenne_coeff;
        totalCoeff += details.coeff;
      }
    });
    matiereCount++;
  });

  const moyenneGenerale = totalCoeff > 0 ? totalMoyCoeff / totalCoeff : 0;

  function getColor(v) {
    if (v >= 16) return '#10B981';
    if (v >= 12) return '#3B82F6';
    if (v >= 10) return '#F59E0B';
    if (v >= 7) return '#F97316';
    return '#EF4444';
  }

  return (
    <Animated.View style={[styles.statsSummary, { opacity: fadeAnim }]}>
      <View style={styles.statsRow}>
        <View style={styles.statsItem}>
          <Icon name="book-open-variant" size={18} color={C.accent} />
          <Text style={styles.statsValue}>{matiereCount}</Text>
          <Text style={styles.statsLabel}>matieres</Text>
        </View>
        <View style={styles.statsDivider} />
        <View style={styles.statsItem}>
          <Icon name="chart-arc" size={18} color={getColor(moyenneGenerale)} />
          <Text style={[styles.statsValue, { color: getColor(moyenneGenerale) }]}>
            {moyenneGenerale.toFixed(2)}
          </Text>
          <Text style={styles.statsLabel}>/20</Text>
        </View>
        <View style={styles.statsDivider} />
        <View style={styles.statsItem}>
          <Icon name="weight" size={18} color={C.accent} />
          <Text style={styles.statsValue}>{totalCoeff}</Text>
          <Text style={styles.statsLabel}>coeff</Text>
        </View>
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  SKELETON LOADER
// ---------------------------------------------------------------------------
function SkeletonBlock({ index }) {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.skeletonBlock, { opacity: pulseAnim }]}>
      <View style={styles.skeletonHeader}>
        <View style={styles.skeletonCircle} />
        <View style={styles.skeletonLineWide} />
      </View>
      <View style={styles.skeletonCard}>
        <View style={styles.skeletonLineWide} />
        <View style={styles.skeletonLineMedium} />
        <View style={styles.skeletonLineNarrow} />
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  MAIN COMPONENT
// ---------------------------------------------------------------------------
export default function NoteBox() {
  const [user, setUser] = useState(null);
  const [idSchool, setIdSchool] = useState(null);
  const [id, setId] = useState(null);
  const [annee, setAnnee] = useState(null);
  const [showError, setShowError] = useState(false);
  const [useDemo, setUseDemo] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  // Animations
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    const fetchStorageData = async () => {
      const result = await loadData();
      if (result) {
        setUser(result);
        setIdSchool(result.etablissement?.id_etab);
        setAnnee(result.disponible?.annee_scolaire?.nom);
        setId(result?.id_inscrit);
      }
    };
    fetchStorageData();

    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(headerSlide, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  
  // console.log('id ',id)

  const fetchNotes = async ({ queryKey }) => {
    try {
      const [_key, schoolId, yr, dId] = queryKey;
      const response = await fetch(`${API_URL}/api/notesEleveView/${schoolId}/${yr}/${dId}/`);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Erreur serveur');
      }
      const data = await response.json();
      return data.data || {};
    } catch (err) {
      if (err instanceof TypeError) {
        throw new Error('Verifiez votre connexion internet');
      }
      throw new Error('Une erreur est survenue');
    }
  };

  const {
    data: notes = {},
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['notes', idSchool, annee, id],
    queryFn: fetchNotes,
    enabled: !!idSchool && !!annee && !!id && !useDemo,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  useEffect(() => {
    if (isError) setShowError(true);
  }, [isError]);

  const displayData = useDemo ? DEMO_NOTES : notes;

  // Collect all available periods
  const allPeriods = new Set();
  Object.values(displayData).forEach((periodes) => {
    Object.keys(periodes).forEach((p) => allPeriods.add(p));
  });
  const sortedPeriods = Array.from(allPeriods).sort((a, b) => Number(a) - Number(b));

  // Filter data by selected period
  const filteredData = {};
  Object.entries(displayData).forEach(([matiere, periodes]) => {
    if (selectedPeriod === 'all') {
      filteredData[matiere] = periodes;
    } else {
      if (periodes[selectedPeriod]) {
        filteredData[matiere] = { [selectedPeriod]: periodes[selectedPeriod] };
      }
    }
  });

  const matiereEntries = Object.entries(filteredData);
  let cardGlobalIndex = 0;

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ── */}
        <Animated.View
          style={[
            styles.header,
            { opacity: headerFade, transform: [{ translateY: headerSlide }] },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerIconWrap}>
              <Icon name="clipboard-text-clock" size={24} color={C.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Mes Notes</Text>
              <Text style={styles.headerSubtitle}>
                Resultats scolaires {annee || '2025-2026'}
              </Text>
            </View>
            {/* Demo toggle */}
            <TouchableOpacity
              style={[styles.demoToggle, useDemo && styles.demoToggleActive]}
              onPress={() => setUseDemo((p) => !p)}
              activeOpacity={0.7}
            >
              <Icon
                name={useDemo ? 'database-check' : 'database-outline'}
                size={16}
                color={useDemo ? C.accent : C.textMuted}
              />
              <Text style={[styles.demoToggleText, useDemo && { color: C.accent }]}>
                {useDemo ? 'Demo' : 'Live'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── STATS SUMMARY ── */}
        {matiereEntries.length > 0 && (
          <StatsSummary notes={filteredData} delay={300} />
        )}

        {/* ── PERIOD FILTER ── */}
        {sortedPeriods.length > 0 && (
          <View style={styles.periodFilterWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.periodFilterContent}
            >
              <PeriodChip
                label="Toutes"
                value="all"
                isActive={selectedPeriod === 'all'}
                color={C.accent}
                onPress={setSelectedPeriod}
                index={0}
              />
              {sortedPeriods.map((p, idx) => (
                <PeriodChip
                  key={p}
                  label={`Periode ${p}`}
                  value={p}
                  isActive={selectedPeriod === p}
                  color={
                    idx === 0
                      ? '#3B82F6'
                      : idx === 1
                        ? '#F59E0B'
                        : idx === 2
                          ? '#10B981'
                          : '#8B5CF6'
                  }
                  onPress={setSelectedPeriod}
                  index={idx + 1}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── LOADING ── */}
        {isLoading && !useDemo && (
          <View style={styles.listWrap}>
            {[0, 1, 2].map((i) => (
              <SkeletonBlock key={i} index={i} />
            ))}
          </View>
        )}

        {/* ── NOTES LIST ── */}
        {matiereEntries.length > 0 && (
          <View style={styles.listWrap}>
            {matiereEntries.map(([matiereNom, periodes], matiereIdx) => {
              const config = matiereConfig[matiereNom] || FALLBACK_CONFIG;
              const bgColor = config.bg || FALLBACK_CONFIG.bg;
              const periodeEntries = Object.entries(periodes).sort(
                (a, b) => Number(a[0]) - Number(b[0])
              );

              return (
                <View key={matiereNom} style={styles.matiereSection}>
                  <MatiereSectionHeader
                    matiereNom={matiereNom}
                    config={config}
                    index={matiereIdx}
                  />
                  {periodeEntries.map(([periodeNum, details]) => {
                    const currentIdx = cardGlobalIndex++;
                    return (
                      <NoteCard
                        key={`${matiereNom}-${periodeNum}`}
                        matiereNom={selectedPeriod === 'all' ? null : matiereNom}
                        periodeNum={periodeNum}
                        details={details}
                        matiereColor={bgColor}
                        index={currentIdx}
                      />
                    );
                  })}
                </View>
              );
            })}
          </View>
        )}

        {/* ── EMPTY STATE ── */}
        {!isLoading && matiereEntries.length === 0 && !useDemo && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <Icon name="clipboard-text-off-outline" size={48} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucune note</Text>
            <Text style={styles.emptySubtitle}>
              Activez le mode demo pour previsualiser l'interface
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => setUseDemo(true)}
              activeOpacity={0.7}
            >
              <Icon name="database-check" size={18} color={C.dark} />
              <Text style={styles.emptyButtonText}>Activer le mode demo</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ── ALERTS ── */}
      <AwesomeAlert
        show={showError}
        title="Erreur"
        message={error?.message || 'Impossible de recuperer les donnees'}
        showConfirmButton={true}
        confirmText="OK"
        onConfirmPressed={() => setShowError(false)}
        confirmButtonColor={C.error}
        titleStyle={styles.alertTitle}
        messageStyle={styles.alertMessage}
        contentContainerStyle={styles.alertContainer}
        confirmButtonTextStyle={styles.alertConfirmText}
        useNativeDriver={true}
        customView={
          <View style={styles.alertIconWrap}>
            <Icon name="alert-circle-outline" size={52} color={C.error} />
          </View>
        }
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
//  STYLES
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.dark,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // ── Header ──
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.textPrimary,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: C.textMuted,
    marginTop: 2,
  },
  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: C.darkCardAlt,
    borderWidth: 1,
    borderColor: C.border,
  },
  demoToggleActive: {
    borderColor: C.accent + '40',
    backgroundColor: C.accentSoft,
  },
  demoToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.textMuted,
    letterSpacing: 0.5,
  },

  // ── Stats summary ──
  statsSummary: {
    marginHorizontal: 20,
    marginTop: 14,
    backgroundColor: C.darkCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: '800',
    color: C.textPrimary,
  },
  statsLabel: {
    fontSize: 12,
    color: C.textMuted,
    fontWeight: '500',
  },
  statsDivider: {
    width: 1,
    height: 28,
    backgroundColor: C.border,
  },

  // ── Period filter ──
  periodFilterWrap: {
    marginTop: 14,
  },
  periodFilterContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  periodChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  periodChipText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── List ──
  listWrap: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // ── Matiere section ──
  matiereSection: {
    marginBottom: 20,
  },
  matiereSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  matiereIconBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 10,
    gap: 3,
  },
  matiereTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.textPrimary,
    letterSpacing: 0.3,
  },
  matiereLine: {
    flex: 1,
    height: 1,
    marginLeft: 8,
  },

  // ── Empty state ──
  emptyWrap: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.darkCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: C.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.dark,
  },

  // ── Skeleton ──
  skeletonBlock: {
    marginBottom: 24,
    gap: 10,
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  skeletonCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.darkCardAlt,
  },
  skeletonLineWide: {
    height: 14,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '70%',
  },
  skeletonLineMedium: {
    height: 12,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '50%',
  },
  skeletonLineNarrow: {
    height: 12,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '30%',
  },
  skeletonCard: {
    backgroundColor: C.darkCard,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: C.border,
  },

  // ── Alerts ──
  alertContainer: {
    borderRadius: 20,
    backgroundColor: C.darkCard,
    padding: 20,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.textPrimary,
  },
  alertMessage: {
    textAlign: 'center',
    color: C.textSecondary,
    fontSize: 14,
  },
  alertConfirmText: {
    fontWeight: '700',
    fontSize: 14,
  },
  alertIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
