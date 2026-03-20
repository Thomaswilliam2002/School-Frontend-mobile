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
import { loadData } from '../config/script';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import React, { useState, useEffect, useRef, useCallback } from 'react';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---------------------------------------------------------------------------
//  PALETTE  --  coherente avec AppNavigator / ProfilBox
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
//  COULEURS PAR JOUR  --  chaque jour a sa propre identite visuelle
// ---------------------------------------------------------------------------
const DAY_THEMES = {
  Lundi: {
    primary: '#3B82F6',     // bleu vif
    soft: 'rgba(59,130,246,0.12)',
    medium: 'rgba(59,130,246,0.25)',
    gradient: '#2563EB',
    icon: 'calendar-month',
    emoji: 'LUN',
  },
  Mardi: {
    primary: '#F59E0B',     // ambre dore
    soft: 'rgba(245,158,11,0.12)',
    medium: 'rgba(245,158,11,0.25)',
    gradient: '#D97706',
    icon: 'fire',
    emoji: 'MAR',
  },
  Mercredi: {
    primary: '#10B981',     // emeraude
    soft: 'rgba(16,185,129,0.12)',
    medium: 'rgba(16,185,129,0.25)',
    gradient: '#059669',
    icon: 'leaf',
    emoji: 'MER',
  },
  Jeudi: {
    primary: '#EC4899',     // rose fuchsia
    soft: 'rgba(236,72,153,0.12)',
    medium: 'rgba(236,72,153,0.25)',
    gradient: '#DB2777',
    icon: 'lightning-bolt',
    emoji: 'JEU',
  },
  Vendredi: {
    primary: '#8B5CF6',     // violet
    soft: 'rgba(139,92,246,0.12)',
    medium: 'rgba(139,92,246,0.25)',
    gradient: '#7C3AED',
    icon: 'star-four-points',
    emoji: 'VEN',
  },
};

// ---------------------------------------------------------------------------
//  DONNEES DE DEMO  --  en attendant le backend
// ---------------------------------------------------------------------------
const DEMO_DATA = {
  'Mathematiques': {
    Lundi: '08h00 - 10h00',
    Mercredi: '10h00 - 12h00',
    Vendredi: '08h00 - 10h00',
  },
  'Francais': {
    Mardi: '08h00 - 10h00',
    Jeudi: '14h00 - 16h00',
  },
  'Anglais': {
    Lundi: '10h00 - 12h00',
    Jeudi: '08h00 - 10h00',
  },
  'Sciences Physiques': {
    Mercredi: '08h00 - 10h00',
    Vendredi: '10h00 - 12h00',
  },
  'Histoire-Geographie': {
    Mardi: '10h00 - 12h00',
    Vendredi: '14h00 - 16h00',
  },
  'Informatique': {
    Lundi: '14h00 - 16h00',
    Mercredi: '14h00 - 16h00',
  },
  'Philosophie': {
    Mardi: '14h00 - 16h00',
    Jeudi: '10h00 - 12h00',
  },
  'Education Physique': {
    Vendredi: '16h00 - 18h00',
  },
};

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

// ---------------------------------------------------------------------------
//  Petites icones par matiere
// ---------------------------------------------------------------------------
const SUBJECT_ICONS = {
  'Mathematiques': 'calculator-variant',
  'Francais': 'book-open-page-variant',
  'Anglais': 'translate',
  'Sciences Physiques': 'atom',
  'Histoire-Geographie': 'earth',
  'Informatique': 'laptop',
  'Philosophie': 'head-lightbulb-outline',
  'Education Physique': 'run-fast',
};

function getSubjectIcon(matiere) {
  for (const [key, icon] of Object.entries(SUBJECT_ICONS)) {
    if (matiere.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return 'book-outline';
}

// ---------------------------------------------------------------------------
//  COMPOSANT : En-tete de page
// ---------------------------------------------------------------------------
function HeaderSection({ fadeAnim, slideAnim }) {
  return (
    <Animated.View
      style={[
        styles.header,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.headerTop}>
        <View style={styles.headerIconWrap}>
          <Icon name="calendar-clock" size={26} color={C.accent} />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Emploi du Temps</Text>
          <Text style={styles.headerSubtitle}>Votre planning hebdomadaire</Text>
        </View>
      </View>

      {/* Barre de jours en miniature */}
      <View style={styles.dayChipsRow}>
        {JOURS.map((jour) => {
          const theme = DAY_THEMES[jour];
          return (
            <View key={jour} style={[styles.dayChip, { backgroundColor: theme.soft }]}>
              <View style={[styles.dayChipDot, { backgroundColor: theme.primary }]} />
              <Text style={[styles.dayChipText, { color: theme.primary }]}>
                {theme.emoji}
              </Text>
            </View>
          );
        })}
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  COMPOSANT : Carte matiere individuelle
// ---------------------------------------------------------------------------
function SubjectCard({ matiere, horaire, dayTheme, index }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          delay: index * 80,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 60,
          friction: 8,
          delay: index * 80,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const iconName = getSubjectIcon(matiere);

  return (
    <Animated.View
      style={[
        styles.subjectCard,
        {
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }],
        },
      ]}
    >
      {/* Icone matiere */}
      <View style={[styles.subjectIconWrap, { backgroundColor: dayTheme.soft }]}>
        <Icon name={iconName} size={20} color={dayTheme.primary} />
      </View>

      {/* Contenu */}
      <View style={styles.subjectContent}>
        <Text style={styles.subjectName} numberOfLines={1}>
          {matiere}
        </Text>
        <View style={styles.timeRow}>
          <Icon name="clock-outline" size={13} color={dayTheme.primary} />
          <Text style={[styles.timeText, { color: dayTheme.primary }]}>
            {horaire}
          </Text>
        </View>
      </View>

      {/* Chevron */}
      <Icon name="chevron-right" size={18} color={C.textMuted} />
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  COMPOSANT : Etat vide pour un jour
// ---------------------------------------------------------------------------
function EmptyDay({ dayTheme }) {
  return (
    <View style={styles.emptyWrap}>
      <View style={[styles.emptyIconCircle, { backgroundColor: dayTheme.soft }]}>
        <Icon name="coffee-outline" size={22} color={dayTheme.primary} />
      </View>
      <Text style={styles.emptyText}>Pas de cours</Text>
      <Text style={styles.emptySubtext}>Profitez de la journee</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
//  COMPOSANT : Carte d'un jour entier
// ---------------------------------------------------------------------------
function DayCard({ jour, emploi, index }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    const delay = index * 120;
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

  const theme = DAY_THEMES[jour];

  // Extraire les matieres du jour
  const subjects = [];
  Object.entries(emploi || {}).forEach(([matiere, planning]) => {
    if (planning[jour]) {
      subjects.push({ matiere, horaire: planning[jour] });
    }
  });
  const count = subjects.length;

  return (
    <Animated.View
      style={[
        styles.dayCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        },
      ]}
    >
      {/* Barre laterale coloree */}
      <View style={[styles.daySideBar, { backgroundColor: theme.primary }]} />

      <View style={styles.dayInner}>
        {/* En-tete du jour */}
        <View style={styles.dayHeader}>
          <View style={styles.dayHeaderLeft}>
            <View style={[styles.dayIconCircle, { backgroundColor: theme.soft }]}>
              <Icon name={theme.icon} size={20} color={theme.primary} />
            </View>
            <View>
              <Text style={styles.dayName}>{jour}</Text>
              <Text style={styles.dayCount}>
                {count > 0 ? `${count} cours` : 'Repos'}
              </Text>
            </View>
          </View>

          {/* Badge compteur */}
          {count > 0 && (
            <View style={[styles.countBadge, { backgroundColor: theme.soft }]}>
              <Text style={[styles.countBadgeText, { color: theme.primary }]}>
                {count}
              </Text>
            </View>
          )}
        </View>

        {/* Separateur */}
        <View style={[styles.daySeparator, { backgroundColor: theme.soft }]} />

        {/* Liste des matieres ou etat vide */}
        {count > 0 ? (
          <View style={styles.subjectsList}>
            {subjects.map((item, idx) => (
              <SubjectCard
                key={`${jour}-${item.matiere}`}
                matiere={item.matiere}
                horaire={item.horaire}
                dayTheme={theme}
                index={idx}
              />
            ))}
          </View>
        ) : (
          <EmptyDay dayTheme={theme} />
        )}

        {/* Barre de progression visuelle en bas */}
        {count > 0 && (
          <View style={styles.progressRow}>
            {subjects.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.progressDot,
                  { backgroundColor: theme.primary, opacity: 0.3 + (idx / count) * 0.7 },
                ]}
              />
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ===========================================================================
//  COMPOSANT PRINCIPAL
// ===========================================================================
export default function EmploitBox() {
  const [user, setUser] = useState(null);
  const [idSchool, setIdSchool] = useState(null);
  const [id, setId] = useState(null);
  const [annee, setAnnee] = useState(null);
  const [showError, setShowError] = useState(false);
  const [useDemo, setUseDemo] = useState(false);

  // -- Animations header --
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-30)).current;

  useEffect(() => {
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
    ]).start();
  }, []);

  useEffect(() => {
    const fetchStorageData = async () => {
      const result = await loadData();
      setUser(result);
      setIdSchool(result.etablissement?.id_etab);
      setAnnee(result.disponible?.annee_scolaire?.nom);
      setId(result.disponible?.id_disponible);
    };
    fetchStorageData();
  }, []);

  // -- Fetch backend --
  const fetchEmploi = async ({ queryKey }) => {
    try {
      const [_key, idSchool, annee, id] = queryKey;
      const response = await fetch(
        `${API_URL}/api/emploiDuTempsClasseEtablissement/${idSchool}/${annee}/${id}/`
      );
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
      throw new Error('Une erreur est survenue');
    }
  };

  const {
    data: emploi = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['emploi', idSchool, annee, id],
    queryFn: fetchEmploi,
    enabled: !!idSchool && !!annee && !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    if (isError) setShowError(true);
  }, [isError]);

  // Donnees a afficher : backend ou demo
  const displayData =
    useDemo || (!isLoading && Object.keys(emploi).length === 0)
      ? DEMO_DATA
      : emploi;

  const toggleDemo = useCallback(() => setUseDemo((prev) => !prev), []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <HeaderSection fadeAnim={headerFade} slideAnim={headerSlide} />

        {/* Toggle demo */}
        <Animated.View
          style={[
            styles.demoToggleWrap,
            { opacity: headerFade, transform: [{ translateY: headerSlide }] },
          ]}
        >
          <TouchableOpacity
            onPress={toggleDemo}
            style={[
              styles.demoToggle,
              useDemo && styles.demoToggleActive,
            ]}
            activeOpacity={0.7}
          >
            <Icon
              name={useDemo ? 'database-eye' : 'database-off-outline'}
              size={16}
              color={useDemo ? C.accent : C.textMuted}
            />
            <Text
              style={[
                styles.demoToggleText,
                useDemo && styles.demoToggleTextActive,
              ]}
            >
              {useDemo ? 'Donnees de demo' : 'Mode demo'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Cartes des jours */}
        {JOURS.map((jour, index) => (
          <DayCard
            key={jour}
            jour={jour}
            emploi={displayData}
            index={index}
          />
        ))}

        {/* Pied de page */}
        <Animated.View style={[styles.footer, { opacity: headerFade }]}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            {Object.keys(displayData).length} matieres au total
          </Text>
          <View style={styles.footerLine} />
        </Animated.View>
      </ScrollView>

      {/* Alertes */}
      <AwesomeAlert
        show={isLoading}
        showProgress={true}
        title="Chargement"
        message="Recuperation de votre emploi du temps..."
        closeOnTouchOutside={false}
        closeOnHardwareBackPress={false}
        progressColor={C.accent}
        progressSize="large"
        titleStyle={styles.alertTitle}
        messageStyle={styles.alertMessage}
        contentContainerStyle={styles.alertContainer}
      />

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
        confirmButtonStyle={styles.alertConfirmBtn}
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

// ===========================================================================
//  STYLES
// ===========================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.dark,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 16,
  },

  // -- Header --
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: C.textPrimary,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: C.textMuted,
    marginTop: 2,
  },

  // -- Day chips row --
  dayChipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 8,
  },
  dayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  dayChipDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dayChipText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // -- Demo toggle --
  demoToggleWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: C.darkCardAlt,
    borderWidth: 1,
    borderColor: C.border,
  },
  demoToggleActive: {
    backgroundColor: C.accentSoft,
    borderColor: 'rgba(0,217,166,0.2)',
  },
  demoToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.textMuted,
  },
  demoToggleTextActive: {
    color: C.accent,
  },

  // -- Day card --
  dayCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 18,
    backgroundColor: C.darkCard,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  daySideBar: {
    width: 4,
  },
  dayInner: {
    flex: 1,
    padding: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayName: {
    fontSize: 17,
    fontWeight: '700',
    color: C.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  dayCount: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 1,
  },
  countBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 14,
    fontWeight: '800',
  },
  daySeparator: {
    height: 1,
    marginVertical: 12,
    borderRadius: 1,
  },

  // -- Subject card --
  subjectsList: {
    gap: 8,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.darkCardAlt,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  subjectIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subjectContent: {
    flex: 1,
    gap: 4,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '600',
    color: C.textPrimary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // -- Progress dots --
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    marginTop: 14,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // -- Empty state --
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 6,
  },
  emptyIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.textSecondary,
  },
  emptySubtext: {
    fontSize: 12,
    color: C.textMuted,
  },

  // -- Footer --
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 30,
    gap: 12,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  footerText: {
    fontSize: 12,
    color: C.textMuted,
    fontWeight: '500',
  },

  // -- Alerts --
  alertContainer: {
    borderRadius: 20,
    backgroundColor: C.darkCard,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.textPrimary,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 14,
    color: C.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  alertIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  alertConfirmBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 28,
  },
  alertConfirmText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
