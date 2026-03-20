import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// ---------------------------------------------------------------------------
//  PALETTE  (identique au reste du projet)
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
//  COULEURS PAR PERFORMANCE
// ---------------------------------------------------------------------------
function getGradeColor(note, total = 20) {
  const pct = note / total;
  if (pct >= 0.8) return '#10B981';   // vert - excellent
  if (pct >= 0.6) return '#3B82F6';   // bleu - bien
  if (pct >= 0.5) return '#F59E0B';   // ambre - passable
  if (pct >= 0.35) return '#F97316';  // orange - insuffisant
  return '#EF4444';                   // rouge - critique
}

function getGradeBg(note, total = 20) {
  const color = getGradeColor(note, total);
  return color + '18';
}

function getGradeLabel(note, total = 20) {
  const pct = note / total;
  if (pct >= 0.8) return 'Excellent';
  if (pct >= 0.6) return 'Bien';
  if (pct >= 0.5) return 'Passable';
  if (pct >= 0.35) return 'Insuffisant';
  return 'Critique';
}

// ---------------------------------------------------------------------------
//  NOTE PILL  (affiche une note individuelle)
// ---------------------------------------------------------------------------
function NotePill({ note, index, animDelay }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const delay = animDelay + index * 80;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 6,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const color = getGradeColor(note);
  const bg = getGradeBg(note);

  return (
    <Animated.View
      style={[
        styles.notePill,
        { backgroundColor: bg, borderColor: color + '30', opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Text style={[styles.notePillText, { color }]}>{note.toFixed(2)}</Text>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  MOYENNE BADGE  (grand badge pour les moyennes)
// ---------------------------------------------------------------------------
function MoyenneBadge({ value, label, icon, delay }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 8,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const color = getGradeColor(value);
  const bg = getGradeBg(value);

  return (
    <Animated.View
      style={[
        styles.moyenneBadge,
        { backgroundColor: bg, borderColor: color + '25', opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <Icon name={icon} size={16} color={color} />
      <Text style={styles.moyenneLabel}>{label}</Text>
      <Text style={[styles.moyenneValue, { color }]}>{value.toFixed(2)}</Text>
      <Text style={[styles.moyenneTotal, { color: color + '80' }]}>/20</Text>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  SECTION ROW  (ligne Interros ou Devoirs)
// ---------------------------------------------------------------------------
function SectionRow({ type, notes, moyenne, somme, animDelay }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: animDelay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay: animDelay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const isInterro = type === 'interro';
  const sectionColor = isInterro ? '#8B5CF6' : '#3B82F6';
  const sectionBg = sectionColor + '15';
  const sectionIcon = isInterro ? 'file-document-edit-outline' : 'clipboard-text-outline';
  const sectionTitle = isInterro ? 'Interrogations' : 'Devoirs';
  const calcLabel = isInterro ? 'Moyenne' : 'Somme';
  const calcValue = isInterro ? moyenne : somme;

  return (
    <Animated.View
      style={[
        styles.sectionRow,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* Header de section */}
      <View style={[styles.sectionHeader, { backgroundColor: sectionBg }]}>
        <View style={styles.sectionHeaderLeft}>
          <View style={[styles.sectionIconWrap, { backgroundColor: sectionColor + '25' }]}>
            <Icon name={sectionIcon} size={16} color={sectionColor} />
          </View>
          <Text style={[styles.sectionTitle, { color: sectionColor }]}>{sectionTitle}</Text>
        </View>
        <View style={[styles.sectionCalcBadge, { backgroundColor: sectionColor + '20' }]}>
          <Text style={[styles.sectionCalcLabel, { color: sectionColor + 'CC' }]}>{calcLabel}</Text>
          <Text style={[styles.sectionCalcValue, { color: sectionColor }]}>
            {calcValue !== undefined && calcValue !== null ? Number(calcValue).toFixed(2) : '--'}
          </Text>
        </View>
      </View>

      {/* Notes */}
      <View style={styles.notesGrid}>
        {notes && notes.length > 0 ? (
          notes.map((note, idx) => (
            <NotePill key={idx} note={Number(note)} index={idx} animDelay={animDelay + 200} />
          ))
        ) : (
          <View style={styles.emptyNotesRow}>
            <Icon name="minus-circle-outline" size={16} color={C.textMuted} />
            <Text style={styles.emptyNotesText}>Aucune note</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  NOTE CARD  (carte complete pour une matiere / une periode)
// ---------------------------------------------------------------------------
export default function NoteCard({
  matiereNom,
  periodeNum,
  details,
  matiereColor,
  index = 0,
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.93)).current;

  const baseDelay = index * 150;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: baseDelay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay: baseDelay,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay: baseDelay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const accentColor = matiereColor || C.accent;
  const accentBg = accentColor + '15';
  const coeff = details?.coeff || '--';
  const moyenne = details?.moyenne;
  const moyenneCoeff = details?.moyenne_coeff;

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        },
      ]}
    >
      {/* Barre laterale coloree */}
      <View style={[styles.cardBar, { backgroundColor: accentColor }]} />

      <View style={styles.cardContent}>
        {/* ── HEADER PERIODE ── */}
        <View style={styles.cardHeader}>
          <View style={[styles.periodeIconWrap, { backgroundColor: accentBg }]}>
            <Icon name="calendar-clock" size={18} color={accentColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.periodeTitle}>Periode {periodeNum}</Text>
            {matiereNom ? (
              <Text style={styles.matiereSubtitle} numberOfLines={1}>{matiereNom}</Text>
            ) : null}
          </View>
          <View style={[styles.coeffChip, { backgroundColor: accentBg, borderColor: accentColor + '30' }]}>
            <Icon name="weight" size={13} color={accentColor} />
            <Text style={[styles.coeffChipText, { color: accentColor }]}>Coeff {coeff}</Text>
          </View>
        </View>

        {/* ── SEPARATOR ── */}
        <View style={styles.cardSeparator} />

        {/* ── INTERROS ── */}
        <SectionRow
          type="interro"
          notes={details?.interro?.notes}
          moyenne={details?.interro?.moyenne}
          animDelay={baseDelay + 200}
        />

        {/* ── DEVOIRS ── */}
        <SectionRow
          type="devoir"
          notes={details?.devoir?.notes}
          somme={details?.devoir?.somme}
          animDelay={baseDelay + 350}
        />

        {/* ── SEPARATOR ── */}
        <View style={styles.cardSeparator} />

        {/* ── MOYENNES FINALES ── */}
        <View style={styles.moyennesRow}>
          {moyenne !== undefined && moyenne !== null && (
            <MoyenneBadge
              value={Number(moyenne)}
              label="Moy. Periode"
              icon="chart-arc"
              delay={baseDelay + 500}
            />
          )}
          {moyenneCoeff !== undefined && moyenneCoeff !== null && (
            <MoyenneBadge
              value={Number(moyenneCoeff)}
              label="Moy. Coeff."
              icon="scale-balance"
              delay={baseDelay + 600}
            />
          )}
        </View>

        {/* ── APPRECIATION ── */}
        {moyenne !== undefined && moyenne !== null && (
          <View style={[styles.appreciationRow, { backgroundColor: getGradeBg(Number(moyenne)) }]}>
            <Icon name="star-circle-outline" size={16} color={getGradeColor(Number(moyenne))} />
            <Text style={[styles.appreciationText, { color: getGradeColor(Number(moyenne)) }]}>
              {getGradeLabel(Number(moyenne))}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  STYLES
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  // ── Card ──
  card: {
    flexDirection: 'row',
    backgroundColor: C.darkCard,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  cardBar: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: 16,
    gap: 14,
  },

  // ── Card Header ──
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  periodeIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodeTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.textPrimary,
    letterSpacing: 0.3,
  },
  matiereSubtitle: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 1,
  },
  coeffChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  coeffChipText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Separator ──
  cardSeparator: {
    height: 1,
    backgroundColor: C.separator,
  },

  // ── Section Row ──
  sectionRow: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  sectionCalcBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sectionCalcLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  sectionCalcValue: {
    fontSize: 14,
    fontWeight: '800',
  },

  // ── Notes Grid ──
  notesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 4,
  },
  notePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  notePillText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  emptyNotesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  emptyNotesText: {
    fontSize: 12,
    color: C.textMuted,
    fontStyle: 'italic',
  },

  // ── Moyennes ──
  moyennesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  moyenneBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  moyenneLabel: {
    fontSize: 10,
    color: C.textMuted,
    fontWeight: '600',
    letterSpacing: 0.3,
    flex: 1,
  },
  moyenneValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  moyenneTotal: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ── Appreciation ──
  appreciationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  appreciationText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
