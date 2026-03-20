import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TYPE_CONFIG = {
  info: {
    icon: 'information-outline',
    label: 'Information',
    color: '#3B82F6',
    bgLight: 'rgba(59, 130, 246, 0.08)',
    bgMedium: 'rgba(59, 130, 246, 0.15)',
    borderColor: '#3B82F6',
  },
  warning: {
    icon: 'alert-outline',
    label: 'Avertissement',
    color: '#F59E0B',
    bgLight: 'rgba(245, 158, 11, 0.08)',
    bgMedium: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#F59E0B',
  },
  success: {
    icon: 'check-circle-outline',
    label: 'Succes',
    color: '#10B981',
    bgLight: 'rgba(16, 185, 129, 0.08)',
    bgMedium: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  error: {
    icon: 'bell-alert-outline',
    label: 'Erreur',
    color: '#EF4444',
    bgLight: 'rgba(239, 68, 68, 0.08)',
    bgMedium: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#EF4444',
  },
};

export default function NotificationCard({ notification, index, onMarkAsRead, onMarkAsNotRead}) {
  const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.info;

  // Animated values
  {/* 
    La Logique des Animations
    C'est le cœur du fichier. Le composant utilise useRef pour créer plusieurs variables d'animation qui ne déclenchent pas de re-rendu inutile :

    Entrée en scène (fadeAnim, slideAnim, scaleAnim) : Quand la liste s'affiche, les cartes apparaissent avec un léger fondu, montent de 40 pixels vers leur position finale et grossissent légèrement. L'utilisation de l'index (delay = index * 100) crée un effet de "cascade" très professionnel.

    Le "Pulse" (Point de lecture) : Si la notification n'est pas lue, un petit point coloré s'anime en boucle (il grossit et devient transparent) pour attirer l'œil de l'utilisateur.

    Interaction tactile (pressAnim) : Quand l'utilisateur appuie sur la carte, celle-ci rétrécit légèrement (0.97), simulant une pression physique.
 */}
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  // Entrance animation with stagger
  useEffect(() => {
    const delay = index * 100;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: notification.read ? 0.55 : 1,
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
        friction: 8,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Pulse animation for unread
  useEffect(() => {
    if (!notification.read) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.8,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [notification.read]);

  {/*
    1. handleMarkAsRead : Marquer comme lu
    Cette fonction est appelée lorsque l'utilisateur clique sur le bouton "Marquer lu". Elle fait deux choses :

    Animation visuelle : Elle lance une transition (Animated.timing) qui réduit l'opacité de la carte (fadeAnim) à 0.55 en 400 millisecondes. Cela donne un effet visuel "grisé" pour indiquer que la notification n'est plus prioritaire.

    Mise à jour des données : Elle appelle la fonction onMarkAsRead(notification.id) passée en accessoire (prop) pour informer le reste de l'application que cette notification spécifique doit être enregistrée comme lue dans la base de données ou l'état global.
 */}
  const handleMarkAsRead = () => {
    Animated.timing(fadeAnim, {
      toValue: 0.55,
      duration: 400,
      useNativeDriver: true,
    }).start();
    onMarkAsRead(notification.id);
  };

  const handleMarkAsNotRead = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
    onMarkAsNotRead(notification.id);
  };

  {/*
    2. handlePressIn : L'appui (Pression)
    Cette fonction se déclenche dès que le doigt de l'utilisateur touche la carte (avant même de relâcher).

    Effet d'enfoncement : Elle utilise Animated.spring pour modifier la valeur de pressAnim vers 0.97.

    Résultat : Comme cette valeur est liée à la propriété scale (échelle) dans le rendu, la carte rétrécit très légèrement. Cela donne l'impression physique que l'on appuie sur un bouton réel.
*/}
  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.97,
      tension: 100,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  {/*
    3. handlePressOut : Le relâchement
    Cette fonction est le miroir de la précédente. Elle se déclenche quand l'utilisateur lève son doigt ou déplace son doigt hors de la carte.

    Retour à la normale : Elle utilise également un ressort (spring) pour ramener la valeur pressAnim à sa taille d'origine, soit 1.

    Résultat : La carte reprend instantanément (mais avec fluidité) sa taille initiale.
*/}
  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      tension: 100,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardOuter,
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
        activeOpacity={0.95}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          { borderLeftColor: config.borderColor },
          notification.read && styles.cardRead,
        ]}
      >
        {/* Unread pulse dot */}
        {!notification.read && (
          <View style={styles.pulseDotContainer}>
            <Animated.View
              style={[
                styles.pulseDotRing,
                {
                  backgroundColor: config.color,
                  opacity: pulseAnim.interpolate({
                    inputRange: [1, 1.8],
                    outputRange: [0.5, 0],
                  }),
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            />
            <View style={[styles.pulseDotCore, { backgroundColor: config.color }]} />
          </View>
        )}

        <View style={styles.cardContent}>
          

          {/* Text content */}
          <View style={styles.textContainer}>
            
            {/* Badge type */}
            <View style={styles.badgeRow}>
                {/* Icon */}
                <View style={[styles.iconContainer, { backgroundColor: config.bgLight }]}>
                    <Icon name={config.icon} size={22} color={config.color} />
                </View>
                {/* Badge */}
                <View style={[styles.badge, { backgroundColor: config.bgMedium }]}>
                    <Text style={[styles.badgeText, { color: config.color }]}>
                    {config.label}
                    </Text>
                </View>
            </View>

            {/* Subject */}
            <Text
              style={[
                styles.subject,
                notification.read && styles.subjectRead,
              ]}
              numberOfLines={1}
            >
              {notification.subject}
            </Text>

            {/* Content 
            numberOfLines={2} : limite le nombre de lignes a 2
            */}
            <Text style={styles.contentText} >
              {notification.content}
            </Text>

            {/* Footer: date, time, mark as read */}
            <View style={styles.footer}>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Icon name="calendar-outline" size={13} color="#94A3B8" />
                  <Text style={styles.metaText}>{notification.date}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Icon name="clock-outline" size={13} color="#94A3B8" />
                  <Text style={styles.metaText}>{notification.time}</Text>
                </View>
              </View>

              {!notification.read ? (
                <TouchableOpacity
                  onPress={handleMarkAsRead}
                  style={styles.markReadButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Icon name="check" size={14} color={config.color} />
                  <Text style={[styles.markReadText, { color: config.color }]}>
                    Marquer lu
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleMarkAsNotRead}
                  style={styles.markReadButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Icon name="check-all" size={14} color={config.color} />
                  <Text style={[styles.markReadText, { color: config.color }]}>
                    Non lu
                  </Text>
                </TouchableOpacity>
                // <View style={styles.readIndicator}>
                //   <Icon name="check-all" size={14} color="#94A3B8" />
                //   <Text style={styles.readIndicatorText}>Lu</Text>
                // </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderLeftWidth: 4,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardRead: {
    backgroundColor: '#F8FAFC',
    shadowOpacity: 0.02,
    elevation: 1,
  },
  pulseDotContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  pulseDotRing: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pulseDotCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
    gap: 14,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'column',
    minWidth: 0,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  subject: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  subjectRead: {
    fontWeight: '500',
    color: '#64748B',
  },
  contentText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
    marginBottom: 10,
  },
  footer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  markReadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  markReadText: {
    fontSize: 12,
    fontWeight: '600',
  },
  readIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readIndicatorText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
