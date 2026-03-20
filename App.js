import React, { useState, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FlashMessage from "react-native-flash-message";
import {AppNavigator} from './src/navigation/AppNavigator';
import { WebSocketProvider } from './src/providers/WebSocketProvider';
import { registerForPushNotificationsAsync } from './src/config/PushService';
import {getInfos} from './src/config/script';

//QueryClientProvider → Permet d’utiliser React Query partout dans l’app.

//WebSocketProvider → Permet de gérer la connexion WebSocket en temps réel.

//NavigationContainer → Conteneur principal pour la navigation (stack, tabs, etc.).

//TabNavigator → L’endroit où tu as tous tes onglets.

//userToken est ton token JWT récupéré après login. Il est utilisé pour sécuriser le WebSocket et les fetch API.

// Dans ton écran de Login ou ton App.js

const queryClient = new QueryClient();

export default function App() {
  console.log("App.js");
  const [userJwtToken, setUserJwtToken] = useState(null);
  useEffect(() => {
    const fetchStorageData = async () => {
        console.log("2. Tentative de lecture du stockage...");
        const result = await getInfos("token"); // ✅ On attend la résolution
        console.log("3. Résultat du stockage :", result);
        setUserJwtToken(result);
    };
    fetchStorageData();
  }, []);

  useEffect(() => {
    // Si le token existe (n'est pas null ou vide)
    console.log("4. État du Token avant Push :", userJwtToken);
    if (userJwtToken) {
      console.log("5. Lancement de la demande de notifications...");
      registerForPushNotificationsAsync(userJwtToken);
    }
  }, [userJwtToken]);

  const userToken = userJwtToken; // après login, récupère le vrai token
  return (
    <QueryClientProvider client={queryClient}>
      <WebSocketProvider token={userToken}>
        <SafeAreaProvider>
          <AppNavigator />
          {/* Le composant doit être à la racine pour être visible partout */}
          <FlashMessage position="top" />
        </SafeAreaProvider>
      </WebSocketProvider>
    </QueryClientProvider>
  );
}