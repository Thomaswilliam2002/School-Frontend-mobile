import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import NotificationCard from './NotificationCard';
import NotificationCard from '../components/notificationsCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const INITIAL_NOTIFICATIONS = [
  {
    id: '1',
    type: 'info',
    subject: 'Mise a jour du systeme',
    content:
      'Une nouvelle version du systeme est disponible. Veuillez mettre a jour votre application pour beneficier des dernieres fonctionnalites et corrections de securite.',
    date: '26 Fev 2026',
    time: '09:30',
    read: false,
  },
  {
    id: '2',
    type: 'warning',
    subject: 'Quota de stockage presque atteint',
    content:
      "Votre espace de stockage est utilise a 85%. Pensez a liberer de l'espace ou a augmenter votre quota pour eviter toute interruption de service.",
    date: '25 Fev 2026',
    time: '14:15',
    read: false,
  },
  {
    id: '3',
    type: 'success',
    subject: 'Paiement confirme',
    content:
      'Votre paiement de 49.99 EUR a ete traite avec succes. Un recu a ete envoye a votre adresse e-mail.',
    date: '25 Fev 2026',
    time: '11:42',
    read: false,
  },
  {
    id: '4',
    type: 'error',
    subject: 'Echec de la synchronisation',
    content:
      'La synchronisation des donnees a echoue en raison d\'une erreur de connexion. Veuillez verifier votre connexion internet et reessayer.',
    date: '24 Fev 2026',
    time: '08:05',
    read: false,
  },
  {
    id: '5',
    type: 'info',
    subject: 'Nouveau commentaire',
    content:
      "Jean Dupont a commente votre document 'Rapport Q1 2026'. Consultez le commentaire pour repondre.",
    date: '24 Fev 2026',
    time: '16:20',
    read: true,
  },
  {
    id: '6',
    type: 'success',
    subject: 'Tache terminee',
    content:
      "La tache 'Migration de la base de donnees' a ete completee avec succes. Toutes les verifications ont ete passees.",
    date: '23 Fev 2026',
    time: '10:00',
    read: true,
  },
];

const FILTER_OPTIONS = [
  { label: 'Toutes', value: 'all', icon: 'filter-variant' },
  { label: 'Info', value: 'info', icon: 'information-outline' },
  { label: 'Alerte', value: 'warning', icon: 'alert-outline' },
  { label: 'Succes', value: 'success', icon: 'check-circle-outline' },
  { label: 'Erreur', value: 'error', icon: 'bell-alert-outline' },
];

const FILTER_COLORS = {
  all: '#6366F1',
  info: '#3B82F6',
  warning: '#F59E0B',
  success: '#10B981',
  error: '#EF4444',
};

export default function NotificationList() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState('all');

  // Animated values
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const toolbarFade = useRef(new Animated.Value(0)).current;
  const toolbarSlide = useRef(new Animated.Value(20)).current;
  const markAllScale = useRef(new Animated.Value(1)).current;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications =
    filter === 'all'
      ? notifications
      : notifications.filter((n) => n.type === filter);

  // Entrance animations
  useEffect(() => {
    Animated.stagger(150, [
      Animated.parallel([
        Animated.timing(headerFade, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(headerSlide, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(toolbarFade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(toolbarSlide, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  function handleMarkAsRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function handleMarkAsNotRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: false } : n))
    );
  }

  function handleMarkAllAsRead() {
    // Button press animation
    Animated.sequence([
      Animated.spring(markAllScale, {
        toValue: 0.9,
        tension: 150,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.spring(markAllScale, {
        toValue: 1,
        tension: 150,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerFade,
              transform: [{ translateY: headerSlide }],
            },
          ]}
        >
          <View style={styles.headerIconContainer}>
            <Icon name="bell-ring-outline" size={24} color="#6366F1" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount > 0
                ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
                : 'Toutes les notifications sont lues'}
            </Text>
          </View>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </Animated.View>

        {/* Filter bar */}
        <Animated.View
          style={[
            styles.toolbar,
            {
              opacity: toolbarFade,
              transform: [{ translateY: toolbarSlide }],
            },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = filter === opt.value;
              const color = FILTER_COLORS[opt.value];
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setFilter(opt.value)}
                  style={[
                    styles.filterChip,
                    isActive && { backgroundColor: color },
                    !isActive && styles.filterChipInactive,
                  ]}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={opt.icon}
                    size={14}
                    color={isActive ? '#FFFFFF' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.filterChipText,
                      isActive && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Mark all as read */}
          {unreadCount > 0 && (
            <Animated.View style={{ transform: [{ scale: markAllScale }] }}>
              <TouchableOpacity
                onPress={handleMarkAllAsRead}
                style={styles.markAllButton}
                activeOpacity={0.7}
              >
                <Icon name="check-all" size={16} color="#6366F1" />
                <Text style={styles.markAllText}>Tout lire</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </Animated.View>

        {/* Separator */}
        <View style={styles.separator} />

        {/* Notification list */}
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification, index) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              index={index}
              onMarkAsRead={handleMarkAsRead}
              onMarkAsNotRead={handleMarkAsNotRead}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Icon name="bell-off-outline" size={40} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>Aucune notification</Text>
            <Text style={styles.emptySubtitle}>
              Les nouvelles notifications apparaitront ici
            </Text>
          </View>
        )}

        {/* Bottom spacing */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 40,
    backgroundColor: '#F1F5F9',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  headerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  unreadBadge: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    minWidth: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  // Toolbar
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366F1',
  },
  // Separator
  separator: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 16,
  },
  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#94A3B8',
  },
});
