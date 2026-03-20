import React, { useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { API_URL } from '../config/env';
// import CustomDrawerContent from './CustomDrawerContent';

import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';


import MainTabs from './Maintabs';

import SettingsScreen from '../screens/SettingsScreen';
// import SupportScreen from '../screens/SupportScreen';
// import AboutScreen from '../screens/AboutScreen';
// import TermsScreen from '../screens/TermsScreen';
// import PrivacyScreen from '../screens/PrivacyScreen';
// import ChangePasswordScreen from '../screens/ChangePasswordScreen';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
    const navigation = useNavigation();
    const [showSettings, setShowSettings] = useState(false);

    const callNotif = async () => {
      try {
        const res = await fetch(`${API_URL}/api/test-push/`, {
          method: "GET",
          headers: {"Content-Type" : "application/json"},
          // body: JSON.stringify({
          //   "code": codeEtab,
          //   "matricule": matricule
          // }),
        });
      }catch (error) {
        console.log(error);
      }
    };
  
    return (
      <DrawerContentScrollView {...props}>
        {/* Exemple d'item simple */}
        <DrawerItem
          label="Accueil"
          onPress={() => navigation.navigate('Accueil')}
          icon={() => <Icon name="home-outline" size={20} />}
        />
  
        {/* Menu déroulant Paramètres */}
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
  
        {/* Autres items */}
        <DrawerItem
          label="Notifications"
          onPress={callNotif}
          icon={() => <Icon name="help-circle-outline" size={20} />}
        />
        <DrawerItem
          label="Aide"
          onPress={() => navigation.navigate('Help')}
          icon={() => <Icon name="help-circle-outline" size={20} />}
        />
      </DrawerContentScrollView>
    );
  }
  
  const styles = StyleSheet.create({
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      justifyContent: 'space-between',
    },
    menuLabel: {
      fontSize: 16,
      marginLeft: 8,
      flex: 1,
    },
    subMenu: {
      paddingLeft: 32,
    },
  });

export default function DrawerNavigator({ route }) {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false, // pas de header du drawer
        headerStyle: { backgroundColor: '#1E3A8A' },
        headerTintColor: '#fff',
        drawerActiveTintColor: '#1E3A8A',
        drawerInactiveTintColor: '#6B7280',
        drawerLabelStyle: { fontSize: 15 },
      }}
    >
        {/* <Drawer.Screen
        name="Menu "
        component={MainTabs}
        initialParams={route?.params}
      /> */}
      <Drawer.Screen name="MainTabs" component={MainTabs} />
      <Drawer.Screen name="Paramètres" component={SettingsScreen} />
      <Drawer.Screen name="Aide & Support" component={SettingsScreen} />
      <Drawer.Screen name="À propos" component={SettingsScreen} />
      <Drawer.Screen name="Conditions d’utilisation" component={SettingsScreen} />
      <Drawer.Screen name="Politique de confidentialité" component={SettingsScreen} />
      <Drawer.Screen name="Changer mot de passe" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}