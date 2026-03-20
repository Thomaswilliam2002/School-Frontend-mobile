import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { matiereConfig, loadData } from '../config/script';
import { useQuery } from '@tanstack/react-query';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import AwesomeAlert from 'react-native-awesome-alerts';
import { API_URL } from '../config/env';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---------------------------------------------------------------------------
//  PALETTE  --  coherente avec AppNavigator / ProfilBox / EmploitBox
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
//  DONNEES DE DEMO
// ---------------------------------------------------------------------------
const DEMO_MATIERES = [
  {
    matiere: { nom: 'Mathematiques', code: 'Mathematiques' },
    enseignant: { nom: 'Dupont', prenom: 'Jean' },
    coefficient: 5,
  },
  {
    matiere: { nom: 'Francais', code: 'Francais' },
    enseignant: { nom: 'Martin', prenom: 'Claire' },
    coefficient: 4,
  },
  {
    matiere: { nom: 'Anglais', code: 'Anglais' },
    enseignant: { nom: 'Brown', prenom: 'Sarah' },
    coefficient: 3,
  },
  {
    matiere: { nom: 'Physique-Chimie-Technologie', code: 'PCT' },
    enseignant: { nom: 'Leclerc', prenom: 'Marc' },
    coefficient: 4,
  },
  {
    matiere: { nom: 'Sciences de la Vie et de la Terre', code: 'SVT' },
    enseignant: { nom: 'Nkoulou', prenom: 'Paul' },
    coefficient: 3,
  },
  {
    matiere: { nom: 'Histoire-Geographie', code: 'HG' },
    enseignant: { nom: 'Obame', prenom: 'Lucie' },
    coefficient: 3,
  },
  {
    matiere: { nom: 'Informatique', code: 'Informatique' },
    enseignant: { nom: 'Moussavou', prenom: 'Eric' },
    coefficient: 2,
  },
  {
    matiere: { nom: 'Education Physique et Sportive', code: 'EPS' },
    enseignant: { nom: 'Bibang', prenom: 'Serge' },
    coefficient: 2,
  },
  {
    matiere: { nom: 'Philosophie', code: 'Philosophie' },
    enseignant: { nom: 'Eyene', prenom: 'Rose' },
    coefficient: 3,
  },
  {
    matiere: { nom: 'Espagnol', code: 'Espagnol' },
    enseignant: { nom: 'Garcia', prenom: 'Maria' },
    coefficient: 2,
  },
];

// ---------------------------------------------------------------------------
//  FALLBACK CONFIG
// ---------------------------------------------------------------------------
const FALLBACK_CONFIG = {
  library: 'MaterialCommunityIcons',
  icon: ['school-outline'],
  color: ['#64748B'],
  bg: '#64748B',
  size: 26,
};

// ---------------------------------------------------------------------------
//  ANIMATED MATIERE CARD
// ---------------------------------------------------------------------------
function MatiereCard({ matiere, config, index, onPressNotes }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const delay = index * 100;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePressIn = useCallback(() => {
    Animated.spring(pressAnim, {
      toValue: 0.97,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressOut = useCallback(() => {
    Animated.spring(pressAnim, {
      toValue: 1,
      tension: 80,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, []);

  const bgColor = config.bg || FALLBACK_CONFIG.bg;
  const softBg = bgColor + '18'; // ~9% opacity hex

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: Animated.multiply(scaleAnim, pressAnim) },
          ],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.cardTouchable}
      >
        {/* Left color accent bar */}
        <View style={[styles.cardAccentBar, { backgroundColor: bgColor }]} />

        <View style={styles.cardInner}>
          {/* ── HEADER ROW ── */}
          <View style={styles.cardHeader}>
            {/* Icon bubble */}
            <View style={[styles.iconBubble, { backgroundColor: softBg }]}>
              {config.icon.map((iconName, idx) => (
                <Icon
                  key={idx}
                  name={iconName}
                  size={config.size || 26}
                  color={config.color[idx] || bgColor}
                  style={idx > 0 ? { marginLeft: 4 } : undefined}
                />
              ))}
            </View>

            {/* Title + code */}
            <View style={styles.cardTitleWrap}>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {matiere.matiere.nom}
              </Text>
              <View style={[styles.codeBadge, { backgroundColor: softBg }]}>
                <Text style={[styles.codeText, { color: bgColor }]}>
                  {matiere.matiere.code}
                </Text>
              </View>
            </View>
          </View>

          {/* ── SEPARATOR ── */}
          <View style={styles.cardSeparator} />

          {/* ── DETAILS ── */}
          <View style={styles.detailsSection}>
            {/* Enseignant */}
            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <Icon name="account-outline" size={16} color={C.textMuted} />
                <Text style={styles.detailLabelText}>Enseignant</Text>
              </View>
              <Text style={styles.detailValue}>
                {matiere.enseignant.nom} {matiere.enseignant.prenom}
              </Text>
            </View>

            {/* Coefficient */}
            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <Icon name="weight" size={16} color={C.textMuted} />
                <Text style={styles.detailLabelText}>Coefficient</Text>
              </View>
              <View style={[styles.coeffBadge, { backgroundColor: bgColor }]}>
                <Text style={styles.coeffText}>
                  {matiere.coefficient || 'N/A'}
                </Text>
              </View>
            </View>
          </View>

          {/* ── NOTES BUTTON ── */}
          <TouchableOpacity
            style={[styles.notesButton, { backgroundColor: softBg }]}
            activeOpacity={0.7}
            onPress={() => onPressNotes && onPressNotes(matiere)}
          >
            <Icon name="clipboard-text-outline" size={18} color={bgColor} />
            <Text style={[styles.notesButtonText, { color: bgColor }]}>
              Voir les notes
            </Text>
            <Icon name="chevron-right" size={18} color={bgColor} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  SKELETON LOADER
// ---------------------------------------------------------------------------
function SkeletonCard({ index }) {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[styles.skeletonCard, { opacity: pulseAnim }]}>
      <View style={styles.skeletonBar} />
      <View style={styles.skeletonInner}>
        <View style={styles.skeletonHeader}>
          <View style={styles.skeletonCircle} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={styles.skeletonLineWide} />
            <View style={styles.skeletonLineNarrow} />
          </View>
        </View>
        <View style={styles.skeletonSep} />
        <View style={styles.skeletonLineWide} />
        <View style={styles.skeletonLineMedium} />
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  MAIN COMPONENT
// ---------------------------------------------------------------------------
export default function MatiereBox() {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [idSchool, setIdSchool] = useState(null);
  const [id, setId] = useState(null);
  const [annee, setAnnee] = useState(null);
  const [showError, setShowError] = useState(false);
  const [useDemo, setUseDemo] = useState(false);

  // Header animation
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  // Stats bar animation
  const statsFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchStorageData = async () => {
      const result = await loadData();
      // console.log('result', result);
      if (result) {
        setUser(result);
        setIdSchool(result.etablissement?.id_etab);
        setAnnee(result.disponible?.annee_scolaire?.nom);
        setId(result?.id_inscrit);

        // console.log('idSchool', idSchool, 'annee', annee, 'id', id);
      }
    };
    fetchStorageData();

    // Animate header
    Animated.parallel([
      Animated.timing(headerFade, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(headerSlide, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.timing(statsFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    });
  }, []);

  const fetchMatiere = async ({ queryKey }) => {
    try {
      const [_key, schoolId, yr, dId] = queryKey;
      // console.log('fetchMatiere', schoolId, yr, dId);
      const response = await fetch(
        `${API_URL}/api/listeMatieresEleve/${dId}/${schoolId}/${yr}/`
      );
      console.log('response', response);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Erreur serveur');
      }
      const data = await response.json();
      return data.data || [];
    } catch (err) {
      if (err instanceof TypeError) {
        throw new Error('Verifiez votre connexion internet');
      }
      // throw new Error('Une erreur est survenue');
      throw err;
    }
  };

  const {
    data: matieres = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['matieres', idSchool, annee, id],
    queryFn: fetchMatiere,
    enabled: !!idSchool && !!annee && !!id && !useDemo,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    if (isError) setShowError(true);
  }, [isError]);

  const displayData = useDemo ? DEMO_MATIERES : matieres;

  const handlePressNotes = useCallback(
    (matiere) => {
      // Navigate to notes screen -- adapt route name to your navigation
      navigation.navigate('Notes', {
        matiereCode: matiere.matiere.code,
        matiereNom: matiere.matiere.nom,
      });
    },
    [navigation]
  );

  // Stats
  const totalMatieres = displayData.length;
  const totalCoeff = displayData.reduce(
    (sum, m) => sum + (m.coefficient || 0),
    0
  );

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
            {
              opacity: headerFade,
              transform: [{ translateY: headerSlide }],
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerIconWrap}>
              <Icon name="bookshelf" size={24} color={C.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Mes Matieres</Text>
              <Text style={styles.headerSubtitle}>
                Programme scolaire {annee || '2025-2026'}
              </Text>
            </View>

            {/* Demo toggle */}
            <TouchableOpacity
              style={[
                styles.demoToggle,
                useDemo && styles.demoToggleActive,
              ]}
              onPress={() => setUseDemo((p) => !p)}
              activeOpacity={0.7}
            >
              <Icon
                name={useDemo ? 'database-check' : 'database-outline'}
                size={16}
                color={useDemo ? C.accent : C.textMuted}
              />
              <Text
                style={[
                  styles.demoToggleText,
                  useDemo && { color: C.accent },
                ]}
              >
                {useDemo ? 'Demo' : 'Live'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stats bar */}
          <Animated.View style={[styles.statsBar, { opacity: statsFade }]}>
            <View style={styles.statItem}>
              <Icon name="book-open-variant" size={16} color={C.accent} />
              <Text style={styles.statValue}>{totalMatieres}</Text>
              <Text style={styles.statLabel}>matieres</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Icon name="weight" size={16} color={C.accent} />
              <Text style={styles.statValue}>{totalCoeff}</Text>
              <Text style={styles.statLabel}>coeff. total</Text>
            </View>
          </Animated.View>
        </Animated.View>

        {/* ── LOADING SKELETON ── */}
        {isLoading && !useDemo && (
          <View style={styles.listWrap}>
            {[0, 1, 2, 3].map((i) => (
              <SkeletonCard key={i} index={i} />
            ))}
          </View>
        )}

        {/* ── MATIERE LIST ── */}
        {(displayData.length > 0 || useDemo) && (
          <View style={styles.listWrap}>
            {displayData.map((matiere, index) => {
              const config =
                matiereConfig[matiere.matiere.code] || FALLBACK_CONFIG;
              return (
                <MatiereCard
                  key={matiere.matiere.code + '-' + index}
                  matiere={matiere}
                  config={config}
                  index={index}
                  onPressNotes={handlePressNotes}
                />
              );
            })}
          </View>
        )}

        {/* ── EMPTY STATE ── */}
        {!isLoading && displayData.length === 0 && !useDemo && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <Icon name="book-off-outline" size={48} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucune matiere</Text>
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

  // ── Stats bar ──
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.darkCard,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: C.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: C.textMuted,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: C.border,
  },

  // ── List ──
  listWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },

  // ── Card ──
  cardWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardTouchable: {
    flexDirection: 'row',
    backgroundColor: C.darkCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  cardAccentBar: {
    width: 4,
  },
  cardInner: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 14,
    gap: 4,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.textPrimary,
    lineHeight: 22,
  },
  codeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // ── Separator ──
  cardSeparator: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
  },

  // ── Details ──
  detailsSection: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailLabelText: {
    fontSize: 13,
    color: C.textMuted,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: C.textPrimary,
    fontWeight: '600',
  },
  coeffBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  coeffText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.white,
  },

  // ── Notes button ──
  notesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  notesButtonText: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },

  // ── Empty state ──
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.darkCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: C.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.dark,
  },

  // ── Skeleton ──
  skeletonCard: {
    flexDirection: 'row',
    backgroundColor: C.darkCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  skeletonBar: {
    width: 4,
    backgroundColor: C.darkCardAlt,
  },
  skeletonInner: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skeletonCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.darkCardAlt,
  },
  skeletonLineWide: {
    height: 14,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '80%',
  },
  skeletonLineNarrow: {
    height: 10,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '40%',
  },
  skeletonLineMedium: {
    height: 12,
    borderRadius: 6,
    backgroundColor: C.darkCardAlt,
    width: '60%',
  },
  skeletonSep: {
    height: 1,
    backgroundColor: C.border,
  },

  // ── Alerts ──
  alertContainer: {
    borderRadius: 20,
    backgroundColor: C.darkCard,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.textPrimary,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 14,
    color: C.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  alertConfirmText: {
    fontSize: 14,
    fontWeight: '700',
  },
  alertIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
