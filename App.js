import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FlashMessage from "react-native-flash-message";
import AppNavigator from './src/navigation/AppNavigator';
import { WebSocketProvider } from './src/providers/WebSocketProvider';

//QueryClientProvider → Permet d’utiliser React Query partout dans l’app.

//WebSocketProvider → Permet de gérer la connexion WebSocket en temps réel.

//NavigationContainer → Conteneur principal pour la navigation (stack, tabs, etc.).

//TabNavigator → L’endroit où tu as tous tes onglets.

//userToken est ton token JWT récupéré après login. Il est utilisé pour sécuriser le WebSocket et les fetch API.

const queryClient = new QueryClient();
export default function App() {
  const userToken = 'TOKEN_JWT_DE_LUTILISATEUR'; // après login, récupère le vrai token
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