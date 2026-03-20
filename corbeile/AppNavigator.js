import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import EvilIcons from 'react-native-vector-icons/EvilIcons';
import useWebSocketUpdater from '../hook/useWebSocketUpdater';
// On importe l'écran qu'on va créer à l'étape 3
import LoginScreen from '../screens/LoginScreen';
import ProfilBox from '../screens/profilBox';
import MatiereBox from '../screens/matiereBox';
import EmploitBox from '../screens/emploitBox';
import NotificationList from '../screens/notificationListe';
import NoteBox from '../screens/noteBox';

// On crée un écran temporaire pour les notes
import { View, Text } from 'react-native';
const NotesScreen = () => <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><Text>Page des Notes</Text></View>;

// Création de la pile (Stack)
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- LE NAVIGATEUR DES ONGLETS (LE BAS + LE HEADER) ---
function MainTabs({route}) {// <--- On récupère "route" ici, c'est le bus !
  // On récupère les données qui viennent du Login
  const dataRecue = route.params?.user;
  const idSchool = dataRecue?.etablissement?.id_etan;
  const studentId = dataRecue.disponible?.id_disponible;
  const annee = dataRecue.annee_scolaire?.id_annee;

  // Hook pour gérer WebSocket et mise à jour du cache
  useWebSocketUpdater({ idSchool, studentId, annee });

  return (
    <Tab.Navigator
      screenOptions={{
        // --- LE HEADER (EN HAUT) ---
        headerShown: true, // On l'active ici pour qu'il soit lié aux onglets
        headerStyle: { backgroundColor: '#123456' },
        headerTintColor: '#fff',
        headerTitle: 'Mon SaaS Scolaire', // Le nom de ton app en haut
        headerRight: () => (
          <Icon name="notifications-outline" size={24} color="#fff" style={{ marginRight: 15 }} />
        ),
        // --- LE TAB BAR (EN BAS) ---
        tabBarStyle: { backgroundColor: '#123456', height: 60 },
        tabBarActiveTintColor: '#226D68',
      }}
    >
      {/* L'ecrant d'accueil. Pour l'instant il affiche le profil de l'eleve */}
      <Tab.Screen 
        name="Accueil" 
        component={ProfilBox} 
        options={{
          tabBarIcon: ({ color }) => <Icon name="home" size={26} color={color} />,
        }} 
      />

      <Tab.Screen 
        name="Emploi du temps" 
        component={EmploitBox} 
        options={{
          tabBarIcon: ({ color }) => <EvilIcons name="calendar" size={26} color={color} />,
        }} 
      />

      <Tab.Screen 
        name="Matieres" 
        component={MatiereBox} 
        options={{
          tabBarIcon: ({ color }) => <Icon name="bookmarks" size={26} color={color} />,
        }}
      />

      <Tab.Screen 
        name="Notes" 
        component={NoteBox} 
        options={{
          tabBarIcon: ({ color }) => <Icon name="trophy-outline" size={26} color={color} />,
        }} 
      />

      <Tab.Screen 
        name="Notifications" 
        component={NotificationList} 
        options={{
          tabBarIcon: ({ color }) => <Icon name="notifications" size={26} color={color} />,
        }} 
      />
    </Tab.Navigator>
  );
}

// --- LE NAVIGATEUR PRINCIPAL ---
export default function AppNavigator() {
  return (
    // L'enveloppe globale obligatoire
    <NavigationContainer>
      {/* Le moteur de la pile */}
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{ 
          headerStyle: {
            backgroundColor: '#123456', // Ton bleu pro
            elevation: 0,               // Supprime l'ombre sur Android
            shadowOpacity: 0,           // Supprime l'ombre sur iOS
          },
          headerTintColor: '#fff',       // Couleur du texte et des boutons
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerTitleAlign: 'center',    // Centre le titre (très moderne sur iOS/Android)
          headerShown: false, // Cache la barre du haut pour le login
          contentStyle: { backgroundColor: '#123456' } // Couleur de fond par défaut
         }} 
      >
        {/* Déclaration des routes */}
        {/* Écran 1 : La Connexion (pas de barres) */}
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
        {/* Écran 2 : L'App une fois connecté (avec les barres haut et bas) */}
        <Stack.Screen name="MainApp" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}