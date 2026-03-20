import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

export default function CustomDrawerContent(props) {
  const { navigation } = props;

  const menuItems = [
    { label: 'Aide & Support', icon: 'help-outline' },
    { label: 'À propos', icon: 'info-outline' },
    { label: 'Conditions d’utilisation', icon: 'description' },
    { label: 'Politique de confidentialité', icon: 'policy' },
    { label: 'Changer mot de passe', icon: 'lock-outline' },
  ];

  const menuWithSub = [
    { label: 'Paramètres', icon: 'settings', sub: [{label: "Langue", icon: "language"}, {label: "Mode sombre", icon: "moon"}, {label: "Taille du texte", icon: "text"}] },
  ]

//   const navigation = useNavigation();
    const [showSettings, setShowSettings] = useState(false);
    

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
      <Animated.View entering={FadeInDown.duration(600)}>
        {/* les items simple */}
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.label)}
          >
            <Icon name={item.icon} size={22} color="#1E3A8A" />
            <Text style={styles.menuText}>{item.label}</Text>
          </TouchableOpacity>
        ))}

        {/* les items avec sous menu */}
        {menuWithSub.map((item, index) => (
            <View key={index}>
                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => setShowSettings(!showSettings)}
                >
                    <Icon name="settings-outline" size={20} />
                    <Text style={styles.menuLabel}>Paramètres</Text>
                    <Icon name={showSettings ? "chevron-up-outline" : "chevron-down-outline"} size={18} />
                </TouchableOpacity>
            
                {showSettings && (
                    <View style={styles.subMenu}>
                    <DrawerItem
                        label="Profil"
                        onPress={() => navigation.navigate('Profile')}
                        icon={() => <Icon name="person-outline" size={16} />}
                    />
                    <DrawerItem
                        label="Notifications"
                        onPress={() => navigation.navigate('Notifications')}
                        icon={() => <Icon name="notifications-outline" size={16} />}
                    />
                    </View>
                )}
            </View>
        ))}

        <TouchableOpacity style={styles.logout}>
          <Icon name="logout" size={22} color="#B91C1C" />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </Animated.View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuText: {
    marginLeft: 15,
    fontSize: 15,
    color: '#1F2937',
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  logoutText: {
    marginLeft: 15,
    fontSize: 15,
    color: '#B91C1C',
    fontWeight: '500',
  },
});