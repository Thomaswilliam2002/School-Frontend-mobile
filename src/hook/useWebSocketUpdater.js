// hooks/useWebSocketUpdater.js
import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { API_URL } from '../config/env';
import { AppState } from "react-native";

export default function useWebSocketUpdater({ idSchool, studentId, annee }) {
  const queryClient = useQueryClient();

  // Gestion de la connexion WebSocket
  //wsRef est une réference vers l'objet WebSocket.on stocke l’objet WebSocket dans une référence pour pouvoir le fermer ou vérifier son état depuis n’importe où dans le hook
  const wsRef = useRef(null);
  //reconnectTimeout : on garde le setTimeout de reconnexion pour pouvoir l’annuler si le composant se démonte.
  const reconnectTimeout = useRef(null);
  //reconnectAttempts : on garde le nombre de tentatives de reconnexion pour pouvoir l’annuler si le composant se démonte.compteur pour faire un backoff exponentiel (1s → 2s → 4s → 8s … max 30s), ce qui évite de spammer le serveur si la connexion tombe.
  const reconnectAttempts = useRef(0);
  //appState : on garde l'état de l'app pour pouvoir savoir si elle est active ou pas.AppState de React Native permet de savoir si l’app est active, en arrière-plan, ou inactive.
  //On stocke l’état courant pour ne reconnecter le WebSocket que si l’app est active.
  const appState = useRef(AppState.currentState);

  // Logique générique de mise à jour du cache
  const updateLogic = (oldData, message) => {
    switch (message.type) {
      case 'CREATE':
        return [...oldData, message.data];
      case 'UPDATE':
        return oldData.map(item =>
          item.id === message.data.id ? message.data : item
        );
      case 'DELETE':
        return oldData.filter(item =>
          item.id !== message.data.id
        );
      default:
        return oldData;
    }
  };

  useEffect(() => {
    if (!idSchool || !studentId || !annee) return;

    const ws = new WebSocket(`ws://${API_URL}/ws/student/${idSchool}/`);

    wsRef.current = ws;

    //On encapsule la création du WebSocket dans une fonction pour pouvoir la réutiliser lors d’une reconnexion.
    ws.onopen = () => {
    console.log("WebSocket connecté");
    reconnectAttempts.current = 0; // reset compteur
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      switch (message.resource) {
        case 'emploi':
          queryClient.setQueryData(
            ['emploi', idSchool, annee, studentId],
            (oldData = []) => updateLogic(oldData, message)
          );
          break;

        case 'notes':
          queryClient.setQueryData(
            ['notes', idSchool, annee, studentId],
            (oldData = []) => updateLogic(oldData, message)
          );
          break;

        case 'notifications':
          queryClient.setQueryData(
            ['notifications', idSchool, annee, studentId],
            (oldData = []) => updateLogic(oldData, message)
          );
          break;

        case 'matiere':
          queryClient.setQueryData(
            ['matiere', idSchool, annee, studentId],
            (oldData = []) => updateLogic(oldData, message)
          );
          break;
          
        default:
          break;
      }
    };

    ws.onerror = (error) => console.log('Erreur WebSocket:', error);

    // Si le WebSocket se ferme et que l’app est active, on reconnecte automatiquement.
    // Le temps d’attente augmente à chaque tentative (1s → 2s → 4s …) pour ne pas surcharger le serveur.
    // Le temps max est limité à 30s.
    ws.onclose = () => {
        console.log('WebSocket fermé');

        // Reconnexion seulement si l'app est active
        if (appState.current === "active") {
            const timeout = Math.min(1000 * 2 ** reconnectAttempts.current, 30000);
            reconnectAttempts.current += 1;
            reconnectTimeout.current = setTimeout(connect, timeout);
        }
    };

    // Gestion du changement d'état de l'app
    //Si l’utilisateur quitte l’app et revient, le WebSocket se reconnecte automatiquement.
    // Cela évite de perdre des messages pendant que l’utilisateur n’utilise pas l’app.
    const handleAppStateChange = (nextAppState) => {
        if (appState.current.match(/inactive|background/) && nextAppState === "active") {
          console.log("App revenue active → tentative de reconnexion WebSocket");
          if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
            connect();
          }
        }
        appState.current = nextAppState;
    };

    AppState.addEventListener("change", handleAppStateChange);

    // Première connexion
    connect();

    // Quand le composant qui utilise le hook est démonté, on :
    // ferme le WebSocket,
    // annule toute reconnexion programmée,
    // supprime l’écoute de changement d’état d’app.
    // Cela évite fuites de mémoire et connexions zombies.
    
    return () => {
        wsRef.current?.close();
        clearTimeout(reconnectTimeout.current);
        AppState.removeEventListener("change", handleAppStateChange);
    }; // Cleanup
  }, [idSchool, studentId, annee, queryClient]);
}
