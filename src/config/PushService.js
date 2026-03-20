import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { API_URL } from './env';

// On définit comment les notifications s'affichent quand l'app est ouverte
//1. Notifications.setNotificationHandler C'est une fonction globale. Elle dit à ton application : "Voici la règle universelle pour gérer les notifications entrantes". Elle s'applique à chaque fois qu'un push arrive.
Notifications.setNotificationHandler({
//2. handleNotification C'est une fonction (ici async) qui s'exécute au moment précis où le signal de la notification touche le téléphone. Elle doit retourner un objet de configuration.
  handleNotification: async () => ({
    //3. Les options de retour : shouldShowAlert: true
    //Action : Affiche la bannière (le petit rectangle en haut de l'écran) même si l'utilisateur est dans l'app.
    //Utilité : Si un parent est en train de consulter l'emploi du temps et qu'un message urgent arrive, il verra la bannière descendre immédiatement.
    shouldShowAlert: true,

    //shouldPlaySound: true
    //Action : Déclenche le son de notification par défaut du téléphone.
    //Utilité : Attire l'attention de l'utilisateur de manière sonore.
    shouldPlaySound: true,

    //shouldSetBadge: false
    //Action : Ne met pas à jour le "badge" (le petit chiffre rouge sur l'icône de l'application sur l'écran d'accueil).
    //Pourquoi "false" ici ? : Souvent, on gère les badges manuellement ou via une autre logique. Si on le mets à true, l'app pourrait afficher "1" sur l'icône dès que la notification arrive.
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync(userToken) {
  let token;

  // 1. Vérification si on est sur un appareil physique (les push ne marchent pas sur simulateur)
  if (!Device.isDevice) {
    alert('Les notifications Push nécessitent un appareil physique');
    return;
  }

  // 2. Demande de permission
  // On demande au système (iOS/Android) : "Est-ce que j'ai le droit d'envoyer des notifications ?"
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  //existingStatus vérifie si l'utilisateur a déjà répondu. Si ce n'est pas le cas (granted), on affiche la fenêtre contextuelle native de demande.
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Permission de notification refusée');
    return;
  }

  // 3. Récupération du Token FCM pour Firebase
  // Note:projectId est celui que tu trouves dans app.json
  try {
    //Le "Device Push Token" : C'est l'identifiant technique généré par Firebase (FCM). Il ressemble à une longue chaîne de caractères aléatoires.
    //Le rôle : C'est l'adresse postale du téléphone. Sans ce token, Firebase ne sait pas à quel appareil envoyer le message.
    token = (await Notifications.getDevicePushTokenAsync()).data;
    console.log("Token FCM récupéré :", token);

    // 4. Envoi du token à ton backend Django
    await sendTokenToBackend(token, userToken);
  } catch (error) {
    console.error("Erreur lors de la récupération du token", error);
  }

  // Configuration spécifique pour Android (canaux de notification)
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  return token;
}

// Fonction pour communiquer avec ton API Django
async function sendTokenToBackend(fcmToken, userToken) {
    try {
      const response = await fetch(`${API_URL}/api/RegisterDeviceView/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fcm_token: fcmToken,
          device_type: Platform.OS,
        }),
      });
  
      const data = await response.json();
      if (response.ok) {
        console.log("Backend notifié avec succès", data);
      } else {
        console.log("Erreur API Django:", data);
      }
    } catch (error) {
      console.error("Erreur réseau:", error.message);
    }
}