import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import useWebSocketUpdater from '../hook/useWebSocketUpdater';

import LoginScreen from '../screens/LoginScreen';
import ProfilBox from '../screens/profilBox';
import NotificationBox from '../../corbeile/notificationBox';
import MatiereBox from '../screens/matiereBox';
import EmploitBox from '../screens/emploitBox';
import NotificationList from '../screens/notificationListe';
import NoteBox from '../screens/noteBox';
import DrawerNavigator from './drawerNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ---------------------------------------------------------------------------
//  PALETTE
// ---------------------------------------------------------------------------
const COLORS = {
  dark: '#0B1929',
  darkCard: '#112240',
  accent: '#00D9A6',
  accentSoft: 'rgba(0,217,166,0.12)',
  accentGlow: 'rgba(0,217,166,0.35)',
  white: '#FFFFFF',
  textMuted: '#8892B0',
  textLight: '#CCD6F6',
  headerGradientTop: '#0F2441',
  headerGradientBottom: '#0B1929',
  tabBarBg: '#0D1F38',
  tabBarBorder: 'rgba(0,217,166,0.08)',
  inactive: '#4A5568',
};

// ---------------------------------------------------------------------------
//  TAB CONFIG
// ---------------------------------------------------------------------------
const TAB_CONFIG = [
  { name: 'Accueil', icon: 'home', iconOutline: 'home-outline' },
  { name: 'Emploi du temps', icon: 'calendar', iconOutline: 'calendar-outline' },
  { name: 'Matieres', icon: 'bookmarks', iconOutline: 'bookmarks-outline' },
  { name: 'Notes', icon: 'trophy', iconOutline: 'trophy-outline' },
  { name: 'Notifications', icon: 'notifications', iconOutline: 'notifications-outline' },
];

// ---------------------------------------------------------------------------
//  ANIMATED HEADER
// ---------------------------------------------------------------------------
function AnimatedHeader() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;
  const dotScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(dotScale, {
        toValue: 1,
        delay: 400,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerInner}>
        <Animated.View
          style={[
            styles.headerLeft,
            { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={styles.headerLogoWrap}>
            <Icon name="school" size={22} color={COLORS.accent} />
            <Animated.View
              style={[
                styles.headerLogoDot,
                { transform: [{ scale: dotScale }] },
              ]}
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>Mon SaaS Scolaire</Text>
            <Text style={styles.headerSubtitle}>Espace personnel</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.headerRight, { opacity: fadeAnim }]}>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <Icon name="search-outline" size={20} color={COLORS.textLight} />
          </TouchableOpacity> 
          
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <View>
              <Icon name="notifications-outline" size={20} color={COLORS.textLight} />
              <View style={styles.headerBadge} />
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
      <View style={styles.headerDivider} />
    </View>
  );
}

// ---------------------------------------------------------------------------
//  SINGLE TAB BUTTON (animated)
// ---------------------------------------------------------------------------
function TabButton({ label, iconName, iconOutline, isFocused, onPress, onLongPress, index }) {
  const scaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const dotWidth = useRef(new Animated.Value(isFocused ? 20 : 0)).current;
  const mountAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, {
      toValue: 1,
      delay: index * 80,
      friction: 6,
      tension: 50,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isFocused ? 1 : 0,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.spring(dotWidth, {
        toValue: isFocused ? 20 : 0,
        friction: 6,
        tension: 60,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isFocused]);

  const handlePressIn = () => {
    Animated.spring(bounceAnim, {
      toValue: 0.85,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(bounceAnim, {
      toValue: 1,
      friction: 4,
      tension: 80,
      useNativeDriver: true,
    }).start();
  };

  const iconScale = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  const bgOpacity = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const labelOpacity = scaleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.5, 0.8, 1],
  });

  const currentIcon = isFocused ? iconName : iconOutline;
  const currentColor = isFocused ? COLORS.accent : COLORS.inactive;

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={styles.tabButton}
    >
      <Animated.View
        style={[
          styles.tabButtonInner,
          {
            transform: [
              { scale: Animated.multiply(bounceAnim, mountAnim) },
            ],
          },
        ]}
      >
        {/* Fond lumineux derriere l'icone quand actif */}
        <Animated.View
          style={[styles.tabGlow, { opacity: bgOpacity }]}
        />

        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          <Icon name={currentIcon} size={24} color={currentColor} />
        </Animated.View>

        <Animated.Text
          style={[
            styles.tabLabel,
            { color: currentColor, opacity: labelOpacity },
          ]}
          numberOfLines={1}
        >
          {label}
        </Animated.Text>

        {/* Indicateur en forme de point/barre sous l'onglet actif */}
        <Animated.View
          style={[
            styles.tabDot,
            { width: dotWidth },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
//  CUSTOM TAB BAR
// ---------------------------------------------------------------------------
function CustomTabBar({ state, descriptors, navigation }) {
  const tabBarAnim = useRef(new Animated.Value(30)).current;
  const tabBarOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(tabBarAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        delay: 200,
        useNativeDriver: true,
      }),
      Animated.timing(tabBarOpacity, {
        toValue: 1,
        duration: 500,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.tabBarContainer,
        {
          opacity: tabBarOpacity,
          transform: [{ translateY: tabBarAnim }],
        },
      ]}
    >
      <View style={styles.tabBarInner}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const config = TAB_CONFIG[index] || TAB_CONFIG[0];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <TabButton
              key={route.key}
              label={config.name}
              iconName={config.icon}
              iconOutline={config.iconOutline}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
              index={index}
            />
          );
        })}
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
//  MAIN TABS
// ---------------------------------------------------------------------------
function MainTabs({ route }) {
  const dataRecue = route.params?.user;
  const idSchool = dataRecue?.etablissement?.id_etan;
  const studentId = dataRecue?.disponible?.id_disponible;
  const annee = dataRecue?.annee_scolaire?.id_annee;

  useWebSocketUpdater({ idSchool, studentId, annee });

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        header: () => <AnimatedHeader />,
      }}
    >
      <Tab.Screen name="Accueil" component={ProfilBox} />
      <Tab.Screen name="Emploi du temps" component={EmploitBox} />
      <Tab.Screen name="Matieres" component={MatiereBox} />
      <Tab.Screen name="Notes" component={NoteBox} />
      <Tab.Screen name="Notifications" component={NotificationList} />
    </Tab.Navigator>
  );
}

// ---------------------------------------------------------------------------
//  MAIN NAVIGATOR
// ---------------------------------------------------------------------------
function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.dark },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        {/* <Stack.Screen name="MainApp" component={MainTabs} /> */}
        <Stack.Screen name="MainApp" component={DrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ---------------------------------------------------------------------------
//  STYLES
// ---------------------------------------------------------------------------
const TAB_BAR_HEIGHT = 78;

const styles = StyleSheet.create({
  /* -------- HEADER -------- */
  headerContainer: {
    backgroundColor: COLORS.dark,
    paddingTop: Platform.OS === 'ios' ? 54 : 38,
    paddingBottom: 0,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogoWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.darkCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  headerBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
    borderWidth: 1.5,
    borderColor: COLORS.darkCard,
  },
  headerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },

  /* -------- TAB BAR -------- */
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: TAB_BAR_HEIGHT + (Platform.OS === 'ios' ? 20 : 0),
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    backgroundColor: COLORS.tabBarBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.tabBarBorder,
    // Ombre subtile vers le haut
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  tabBarInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },

  /* -------- TAB BUTTON -------- */
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: TAB_BAR_HEIGHT,
  },
  tabButtonInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
    position: 'relative',
  },
  tabGlow: {
    position: 'absolute',
    top: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accentSoft,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginTop: 2,
  },
  tabDot: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.accent,
    marginTop: 3,
  },
});

export {MainTabs, AppNavigator};