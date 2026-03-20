import AsyncStorage from '@react-native-async-storage/async-storage';
const saveData = async (data) => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(data));
      console.log('Données sauvegardées');
    } catch (e) {
      console.log('Erreur sauvegarde', e);
    }
};

const deleteData = async (userName) => {
    try {
      await AsyncStorage.removeItem(userName);
    } catch (e) {
      console.log('Erreur suppression', e);
    }
};

// cette fonction permet de stocker tout les utilisateurs et autre donner de l'application. les different profiles seront stocké ici.
const saveInfos = async (dataName,data) => {
    try {
      await AsyncStorage.setItem(dataName, JSON.stringify(data))
    } catch (e) {
      console.log('Erreur sauvegarde', e);
    }
}

const getInfos = async (dataName) => {
  try {
      const data = await AsyncStorage.getItem(dataName);
      return JSON.parse(data) !== null ? JSON.parse(data) : null;
  } catch (e) {
      console.log('Erreur chargement', e);
  }
};

const userHistory = async (newUserData) => {
  // 1. Récupérer l'historique actuel (ou un tableau vide si rien n'existe)
  const history = await getInfos('users_history') || [];

  // 2. Vérifier si l'utilisateur est déjà présent (par son ID unique)
  const exists = history.find(user => user.id_inscrit === newUserData.id_inscrit);

  if (!exists) {
    // 3. Ajouter le nouvel utilisateur au tableau
    const updatedHistory = [...history, newUserData];

    // 4. Sauvegarder le nouveau tableau complet
    await saveInfos('users_history', updatedHistory);
  } 
  // else {
  //   console.log("L'utilisateur est déjà dans l'historique.");
  // }
};


// permet de servire les deonnees de l'utilisateur actuellement connecté
const loadData = async () => {
    try {
        const data = await AsyncStorage.getItem('userData');
        return JSON.parse(data);
    } catch (e) {
        console.log('Erreur chargement', e);
    }
};

// permet de verifier si une clé existe
const checkKey = async () => {
  try {
    const value = await AsyncStorage.getItem('user_token');
    let resultat = false;
    if (value !== null) {
      resultat = true;
    }
    return resultat;
  } catch (error) {
    console.log("Erreur de lecture", error);
  }
};

const matiereConfig = {
  "Mathematiques": {
    library: "Ionicons",
    icon: ["calculator-outline"],
    color: ["#2563EB"],       // Bleu math
    bg: "#DBEAFE",
    size: 30,
  },

  "Francais": {
    library: "MaterialCommunityIcons",
    icon: ["book-open-page-variant"], //book-open-page-variant
    color: ["#DC2626"],       // Rouge littérature
    bg: "#FEE2E2",
    size: 30,
  },

  "Anglais": {
    library: "Ionicons",
    icon: ["language"], //chatbubble-ellipses-outline
    color: ["#F59E0B"],       // Orange communication
    bg: "#FEF3C7",
    size: 30,
  },

  "Histoire": {
    library: "Ionicons",
    icon: ["book-outline"], //time-outline
    color: ["#7C3AED"],       // Violet ancien
    bg: "#EDE9FE",
    size: 30,
  },

  "Geographie": {
    library: "Ionicons",
    icon: ["earth-outline"],
    color: ["#059669"],       // Vert terre
    bg: "#D1FAE5",
    size: 30,
  },

  "Physique": {
    library: "Ionicons",
    icon: ["planet-outline"],
    color: ["#0EA5E9"],       // Bleu science
    bg: "#E0F2FE",
    size: 30,
  },

  "Chimie": {
    library: "Ionicons",
    icon: ["flask-outline"],
    color: ["#9333EA"],       // Violet chimie
    bg: "#F3E8FF",
    size: 30,
  },

  "PCT": {
    library: "Ionicons",
    icon: ["planet-outline","flask-outline","hardware-chip-outline"],
    color: ["#9333EA","#9333EA","#4F46E5"],       // Violet chimie
    bg: "#F3E8FF",
    size: 30,
  },

  "Biologie": {
    library: "Ionicons",
    icon: ["leaf-outline"],
    color: ["#16A34A"],       // Vert nature
    bg: "#DCFCE7",
    size: 30,
  },

  "SVT": {
    library: "Ionicons",
    icon: ["leaf-outline", "earth-outline"],
    color: ["#16A34A","#059669"],       // Vert nature
    bg: "#74EC8D",
    size: 30,
  },

  "Informatique": {
    library: "Ionicons",
    icon: ["hardware-chip-outline"],
    color: ["#4F46E5"],       // Indigo tech
    bg: "#E0E7FF",
    size: 30,
  },

  "EPS": {
    library: "Ionicons",
    icon: ["football-outline"],
    color: ["#EA580C"],       // Orange sport
    bg: "#FFEDD5",
    size: 30,
  },

  "Musique": {
    library: "Ionicons",
    icon: ["musical-notes-outline"],
    color: ["#DB2777"],       // Rose artistique
    bg: "#FCE7F3",
    size: 30,
  },

  "Art": {
    library: "Ionicons",
    icon: ["color-palette-outline"],
    color: ["#CA8A04"],       // Jaune artistique
    bg: "#FEF9C3",
    size: 30,
  },

  "Dessin": {
    library: "Ionicons",
    icon: ["pencil-outline"],
    color: ["#0891B2"],       // Cyan créatif
    bg: "#CFFAFE",
    size: 30,
  },

  "Allemand": {
    library: "Ionicons",
    icon: ["flag-outline"],
    color: ["#374151"],       // Gris sérieux
    bg: "#F3F4F6",
    size: 30,
  },

  "Espagnol": {
    library: "Ionicons",
    icon: ["sunny-outline"],
    color: ["#B91C1C"],       // Rouge chaud
    bg: "#FEE2E2",
    size: 30,
  },
};


export {saveData, loadData, matiereConfig, deleteData, getInfos, saveInfos, checkKey, userHistory};