import React, { createContext, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children, token }) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const ws = new WebSocket(`wss://ton-backend.com/ws/?token=${token}`);

    ws.onopen = () => console.log('WebSocket connecté');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Exemple : mise à jour messages et notifications
      if(data.type === 'message') {
        queryClient.setQueryData(['messages'], old => old ? [...old, data.payload] : [data.payload]);
      }
      if(data.type === 'notification') {
        queryClient.setQueryData(['notifications'], old => old ? [...old, data.payload] : [data.payload]);
      }
    };

    return () => ws.close();
  }, [token]);

  return (
    <WebSocketContext.Provider value={{}}>
      {children}
    </WebSocketContext.Provider>
  );
};

// Role: Gérer la connexion WebSocket. Gérer la connexion WebSocket en temps réel et mettre à jour les données dans React Query.

// Se connecte au WebSocket avec le token utilisateur

// Écoute les messages envoyés par le serveur (onmessage)

// Met à jour les données dans React Query pour que les composants utilisent toujours les dernières données

// Ferme la connexion quand le composant est démonté