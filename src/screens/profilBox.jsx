import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Image,
    Animated,
    Dimensions,
    TouchableOpacity,
    StatusBar,
  } from 'react-native';
  import { useState, useEffect, useRef } from 'react';
  import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
  import { loadData } from '../config/script';
  
  const { width: SCREEN_WIDTH } = Dimensions.get('window');
  
  // -- Palette coherente avec AppNavigator --
  const C = {
    dark: '#0B1929',
    darkCard: '#122338',
    darkCardAlt: '#1A2D45',
    accent: '#00D9A6',
    accentSoft: 'rgba(0, 217, 166, 0.1)',
    accentMid: 'rgba(0, 217, 166, 0.25)',
    white: '#FFFFFF',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    border: 'rgba(255,255,255,0.06)',
    separator: 'rgba(255,255,255,0.04)',
    avatarRing: 'rgba(0, 217, 166, 0.35)',
    overlay: 'rgba(11, 25, 41, 0.6)',
  };
  
  // -- Sections definition --
  const SECTIONS = [
    {
      title: 'Identite',
      icon: 'account-outline',
      fields: [
        { label: 'Matricule', index: 2 },
        { label: 'Nom', index: 1 },
        { label: 'Prenom', index: 3 },
        { label: 'Date de naissance', index: 5 },
        { label: 'Sexe', index: 4 },
      ],
    },
    {
      title: 'Contacts',
      icon: 'phone-outline',
      fields: [
        { label: 'Parent 1', index: 6 },
        { label: 'Tel 1', index: 7 },
        { label: 'Email 1', index: 10 },
        { label: 'Parent 2', index: 8 },
        { label: 'Tel 2', index: 9 },
        { label: 'Email 2', index: 11 },
      ],
    },
    {
      title: 'Adresse',
      icon: 'map-marker-outline',
      fields: [{ label: 'Adresse', index: 12 }],
    },
  ];
  
  // -- Helper to get value by original object index --
  function getValueByIndex(obj, idx) {
    if (!obj) return null;
    const entries = Object.entries(obj);
    if (idx < entries.length) return entries[idx][1];
    return null;
  }
  
  // -- Field icon mapping --
  const FIELD_ICONS = {
    Matricule: 'identifier',
    Nom: 'account',
    Prenom: 'account-outline',
    'Date de naissance': 'calendar',
    Sexe: 'gender-male-female',
    'Parent 1': 'account-heart',
    'Tel 1': 'phone',
    'Email 1': 'email-outline',
    'Parent 2': 'account-heart-outline',
    'Tel 2': 'phone-outline',
    'Email 2': 'email',
    Adresse: 'home-map-marker',
  };
  
  // ====== Loading skeleton ======
  function LoadingSkeleton() {
    const pulseAnim = useRef(new Animated.Value(0.3)).current;
  
    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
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
    }, [pulseAnim]);
  
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.dark} />
        <Animated.View
          style={[styles.loadingAvatar, { opacity: pulseAnim }]}
        />
        <Animated.View
          style={[styles.loadingLine, { opacity: pulseAnim, width: 160 }]}
        />
        <Animated.View
          style={[
            styles.loadingLine,
            { opacity: pulseAnim, width: 120, marginTop: 8 },
          ]}
        />
        {[1, 2, 3].map((i) => (
          <Animated.View
            key={i}
            style={[styles.loadingCard, { opacity: pulseAnim }]}
          />
        ))}
      </View>
    );
  }
  
  // ====== Section Card ======
  function SectionCard({ section, eleve, index, scrollY }) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
  
    useEffect(() => {
      const delay = 400 + index * 150;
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
          friction: 12,
          delay,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 12,
          delay,
          useNativeDriver: true,
        }),
      ]).start();
    }, [fadeAnim, slideAnim, scaleAnim, index]);
  
    return (
      <Animated.View
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        {/* Section header */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconWrap}>
            <Icon name={section.icon} size={18} color={C.accent} />
          </View>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionDivider} />
        </View>
  
        {/* Fields */}
        {section.fields.map((field, fIdx) => {
          const value = getValueByIndex(eleve, field.index);
          const isLast = fIdx === section.fields.length - 1;
          return (
            <View
              key={field.label}
              style={[styles.fieldRow, !isLast && styles.fieldRowBorder]}
            >
              <View style={styles.fieldIconWrap}>
                <Icon
                  name={FIELD_ICONS[field.label] || 'information-outline'}
                  size={16}
                  color={C.textMuted}
                />
              </View>
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <Text style={styles.fieldValue} numberOfLines={2}>
                  {value ?? '---'}
                </Text>
              </View>
            </View>
          );
        })}
      </Animated.View>
    );
  }
  
  // ====== School Info Card ======
  function SchoolCard({ donner, index }) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
  
    useEffect(() => {
      const delay = 400 + index * 150;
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
          friction: 12,
          delay,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 12,
          delay,
          useNativeDriver: true,
        }),
      ]).start();
    }, [fadeAnim, slideAnim, scaleAnim, index]);
  
    const schoolFields = [
      {
        icon: 'google-classroom',
        label: 'Classe',
        value: donner?.disponible?.classe
          ? `${donner.disponible.classe.nom}`
          : '---',
      },
      {
        icon: 'school-outline',
        label: "Niveau d'etude",
        value: donner?.disponible?.classe?.niveau?.nom ?? '---',
      },
      {
        icon: 'domain',
        label: 'Etablissement',
        value: donner?.disponible?.etablissement?.nom ?? '---',
      },
      {
        icon: 'map-marker-radius-outline',
        label: "Adresse de l'etablissement",
        value: donner?.disponible?.etablissement?.adresse ?? '---',
      },
      {
        icon: 'calendar-range',
        label: 'Annee scolaire',
        value: donner?.disponible?.annee_scolaire?.nom ?? '---',
      },
    ];
  
    return (
      <Animated.View
        style={[
          styles.sectionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconWrap, { backgroundColor: 'rgba(99, 102, 241, 0.12)' }]}>
            <Icon name="school" size={18} color="#818CF8" />
          </View>
          <Text style={styles.sectionTitle}>Scolarite</Text>
          <View style={styles.sectionDivider} />
        </View>
  
        {schoolFields.map((field, fIdx) => {
          const isLast = fIdx === schoolFields.length - 1;
          return (
            <View
              key={field.label}
              style={[styles.fieldRow, !isLast && styles.fieldRowBorder]}
            >
              <View style={styles.fieldIconWrap}>
                <Icon name={field.icon} size={16} color={C.textMuted} />
              </View>
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <Text style={styles.fieldValue} numberOfLines={2}>
                  {field.value}
                </Text>
              </View>
            </View>
          );
        })}
      </Animated.View>
    );
  }
  
  // ====== Main Component ======
  export default function ProfilBox() {
    const [donner, setDonner] = useState(null);
    const scrollY = useRef(new Animated.Value(0)).current;
  
    // Header animations
    const headerFade = useRef(new Animated.Value(0)).current;
    const headerSlide = useRef(new Animated.Value(-30)).current;
    const avatarScale = useRef(new Animated.Value(0)).current;
    const avatarRotate = useRef(new Animated.Value(0)).current;
    const nameFade = useRef(new Animated.Value(0)).current;
    const nameSlide = useRef(new Animated.Value(20)).current;
  
    // Pulse animation for avatar ring
    const ringPulse = useRef(new Animated.Value(1)).current;
  
    useEffect(() => {
      const fetchStorageData = async () => {
        const result = await loadData();
        setDonner(result);
      };
      fetchStorageData();
    }, []);
  
    useEffect(() => {
      if (!donner) return;
  
      // Start entrance animations
      Animated.stagger(100, [
        // Header label
        Animated.parallel([
          Animated.timing(headerFade, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.spring(headerSlide, {
            toValue: 0,
            tension: 60,
            friction: 12,
            useNativeDriver: true,
          }),
        ]),
        // Avatar
        Animated.parallel([
          Animated.spring(avatarScale, {
            toValue: 1,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(avatarRotate, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
        // Name
        Animated.parallel([
          Animated.timing(nameFade, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.spring(nameSlide, {
            toValue: 0,
            tension: 60,
            friction: 12,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
  
      // Pulse ring loop
      Animated.loop(
        Animated.sequence([
          Animated.timing(ringPulse, {
            toValue: 1.08,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(ringPulse, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, [donner, headerFade, headerSlide, avatarScale, avatarRotate, nameFade, nameSlide, ringPulse]);
  
    if (!donner) {
      return <LoadingSkeleton />;
    }
  
    const fullName = `${getValueByIndex(donner?.eleve, 3) || ''} ${getValueByIndex(donner?.eleve, 1) || ''}`.trim();
    const matricule = getValueByIndex(donner?.eleve, 2) || '';
    const classe = donner?.disponible?.classe?.nom || '';
  
    const avatarRotateInterp = avatarRotate.interpolate({
      inputRange: [0, 1],
      outputRange: ['-8deg', '0deg'],
    });
  
    // Parallax for header background
    const headerTranslate = scrollY.interpolate({
      inputRange: [0, 200],
      outputRange: [0, -60],
      extrapolate: 'clamp',
    });
  
    const headerOpacity = scrollY.interpolate({
      inputRange: [0, 150],
      outputRange: [1, 0.3],
      extrapolate: 'clamp',
    });
  
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.dark} />
  
        <Animated.ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          {/* ---- Header area ---- */}
          <Animated.View
            style={[
              styles.headerArea,
              {
                transform: [{ translateY: headerTranslate }],
                opacity: headerOpacity,
              },
            ]}
          >
            {/* Decorative accent shapes */}
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />
  
            {/* Top label */}
            <Animated.View
              style={[
                styles.headerLabelWrap,
                {
                  opacity: headerFade,
                  transform: [{ translateY: headerSlide }],
                },
              ]}
            >
              <Icon name="account-circle" size={16} color={C.accent} />
              <Text style={styles.headerLabel}>Mon Profil</Text>
            </Animated.View>
  
            {/* Avatar */}
            <Animated.View
              style={[
                styles.avatarOuter,
                {
                  transform: [
                    { scale: Animated.multiply(avatarScale, ringPulse) },
                  ],
                },
              ]}
            >
              <View style={styles.avatarRing}>
                <Animated.View
                  style={[
                    styles.avatarInner,
                    { transform: [{ rotate: avatarRotateInterp }] },
                  ]}
                >
                  <Image
                    style={styles.avatarImage}
                    source={{
                      uri:
                        donner?.eleve?.photo_url ||
                        'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                    }}
                  />
                </Animated.View>
              </View>
            </Animated.View>
  
            {/* Name and badges */}
            <Animated.View
              style={[
                styles.nameArea,
                {
                  opacity: nameFade,
                  transform: [{ translateY: nameSlide }],
                },
              ]}
            >
              <Text style={styles.nameText}>{fullName || 'Eleve'}</Text>
  
              <View style={styles.badgeRow}>
                {matricule ? (
                  <View style={styles.badge}>
                    <Icon name="identifier" size={13} color={C.accent} />
                    <Text style={styles.badgeText}>{matricule}</Text>
                  </View>
                ) : null}
                {classe ? (
                  <View style={[styles.badge, styles.badgeAlt]}>
                    <Icon name="google-classroom" size={13} color="#818CF8" />
                    <Text style={[styles.badgeText, { color: '#818CF8' }]}>
                      {classe}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Animated.View>
          </Animated.View>
  
          {/* ---- Info Sections ---- */}
          <View style={styles.sectionsWrap}>
            {SECTIONS.map((section, idx) => (
              <SectionCard
                key={section.title}
                section={section}
                eleve={donner?.eleve}
                index={idx}
                scrollY={scrollY}
              />
            ))}
  
            <SchoolCard donner={donner} index={SECTIONS.length} />
          </View>
  
          {/* Bottom spacer */}
          <View style={{ height: 40 }} />
        </Animated.ScrollView>
      </View>
    );
  }
  
  // ====== Styles ======
  const AVATAR_SIZE = 120;
  
  const styles = StyleSheet.create({
    // Container
    container: {
      flex: 1,
      backgroundColor: C.dark,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 30,
    },
  
    // Header
    headerArea: {
      alignItems: 'center',
      paddingTop: 50,
      paddingBottom: 30,
      overflow: 'hidden',
    },
    decorCircle1: {
      position: 'absolute',
      top: -40,
      right: -50,
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: C.accentSoft,
    },
    decorCircle2: {
      position: 'absolute',
      top: 60,
      left: -60,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(129, 140, 248, 0.06)',
    },
  
    // Header label
    headerLabelWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 24,
      paddingHorizontal: 14,
      paddingVertical: 6,
      backgroundColor: C.accentSoft,
      borderRadius: 20,
    },
    headerLabel: {
      color: C.accent,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 0.5,
    },
  
    // Avatar
    avatarOuter: {
      marginBottom: 18,
    },
    avatarRing: {
      width: AVATAR_SIZE + 12,
      height: AVATAR_SIZE + 12,
      borderRadius: (AVATAR_SIZE + 12) / 2,
      borderWidth: 2.5,
      borderColor: C.avatarRing,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
    avatarInner: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      overflow: 'hidden',
      backgroundColor: C.darkCard,
    },
    avatarImage: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
    },
  
    // Name
    nameArea: {
      alignItems: 'center',
    },
    nameText: {
      fontSize: 22,
      fontWeight: '700',
      color: C.textPrimary,
      letterSpacing: 0.3,
      marginBottom: 10,
    },
    badgeRow: {
      flexDirection: 'row',
      gap: 8,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      backgroundColor: C.accentSoft,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: C.accentMid,
    },
    badgeAlt: {
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      borderColor: 'rgba(129, 140, 248, 0.2)',
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: C.accent,
    },
  
    // Sections
    sectionsWrap: {
      paddingHorizontal: 16,
      gap: 14,
    },
  
    // Section card
    sectionCard: {
      backgroundColor: C.darkCard,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: C.border,
      overflow: 'hidden',
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 12,
      gap: 10,
    },
    sectionIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: C.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: C.textPrimary,
      letterSpacing: 0.3,
    },
    sectionDivider: {
      flex: 1,
      height: 1,
      backgroundColor: C.separator,
      marginLeft: 8,
    },
  
    // Field row
    fieldRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
    },
    fieldRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: C.separator,
    },
    fieldIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: C.darkCardAlt,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    fieldContent: {
      flex: 1,
    },
    fieldLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: C.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 3,
    },
    fieldValue: {
      fontSize: 15,
      fontWeight: '500',
      color: C.textPrimary,
      lineHeight: 21,
    },
  
    // Loading skeleton
    loadingContainer: {
      flex: 1,
      backgroundColor: C.dark,
      alignItems: 'center',
      paddingTop: 80,
      gap: 12,
    },
    loadingAvatar: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      backgroundColor: C.darkCard,
      marginBottom: 10,
    },
    loadingLine: {
      height: 14,
      borderRadius: 7,
      backgroundColor: C.darkCard,
    },
    loadingCard: {
      width: SCREEN_WIDTH - 32,
      height: 140,
      borderRadius: 16,
      backgroundColor: C.darkCard,
      marginTop: 12,
    },
  });
  