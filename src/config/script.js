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
  // ─── SCIENCES EXACTES ─────────────────────────────────────────────
  "Mathematiques": {
    library: "MaterialCommunityIcons",
    icon: ["math-compass"],
    color: ["#3B82F6"],
    bg: "#3B82F6",
    size: 26,
  },

  "Physique": {
    library: "MaterialCommunityIcons",
    icon: ["atom-variant"],
    color: ["#0EA5E9"],
    bg: "#0EA5E9",
    size: 26,
  },

  "Chimie": {
    library: "MaterialCommunityIcons",
    icon: ["flask-round-bottom"],
    color: ["#A855F7"],
    bg: "#A855F7",
    size: 26,
  },

  // PCT = Physique + Chimie + Technologie  (3 disciplines = 3 icones)
  "PCT": {
    library: "MaterialCommunityIcons",
    icon: ["atom-variant", "flask-round-bottom", "cog-outline"],
    color: ["#0EA5E9", "#A855F7", "#6366F1"],
    bg: "#6366F1",
    size: 22,
  },

  // SPCT = Sciences Physiques Chimiques et Technologiques
  "SPCT": {
    library: "MaterialCommunityIcons",
    icon: ["atom-variant", "flask-round-bottom", "cog-outline", "lightning-bolt"],
    color: ["#0EA5E9", "#A855F7", "#6366F1", "#F59E0B"],
    bg: "#4F46E5",
    size: 20,
  },

  // ─── SCIENCES NATURELLES ──────────────────────────────────────────
  "Biologie": {
    library: "MaterialCommunityIcons",
    icon: ["dna"],
    color: ["#10B981"],
    bg: "#10B981",
    size: 26,
  },

  // SVT = Sciences de la Vie + Sciences de la Terre  (2 disciplines)
  "SVT": {
    library: "MaterialCommunityIcons",
    icon: ["dna", "earth"],
    color: ["#10B981", "#059669"],
    bg: "#059669",
    size: 22,
  },

  "Geologie": {
    library: "MaterialCommunityIcons",
    icon: ["image-filter-hdr"],
    color: ["#78716C"],
    bg: "#78716C",
    size: 26,
  },

  // ─── LANGUES & LETTRES ────────────────────────────────────────────
  "Francais": {
    library: "MaterialCommunityIcons",
    icon: ["feather"],
    color: ["#EF4444"],
    bg: "#EF4444",
    size: 26,
  },

  "Anglais": {
    library: "MaterialCommunityIcons",
    icon: ["translate"],
    color: ["#F59E0B"],
    bg: "#F59E0B",
    size: 26,
  },

  "Allemand": {
    library: "MaterialCommunityIcons",
    icon: ["alpha-d-box-outline"],
    color: ["#64748B"],
    bg: "#64748B",
    size: 26,
  },

  "Espagnol": {
    library: "MaterialCommunityIcons",
    icon: ["alpha-e-box-outline"],
    color: ["#DC2626"],
    bg: "#DC2626",
    size: 26,
  },

  "Arabe": {
    library: "MaterialCommunityIcons",
    icon: ["abjad-arabic"],
    color: ["#0D9488"],
    bg: "#0D9488",
    size: 26,
  },

  "Latin": {
    library: "MaterialCommunityIcons",
    icon: ["pillar"],
    color: ["#92400E"],
    bg: "#92400E",
    size: 26,
  },

  // ─── SCIENCES HUMAINES ────────────────────────────────────────────
  "Histoire": {
    library: "MaterialCommunityIcons",
    icon: ["book-clock"],
    color: ["#7C3AED"],
    bg: "#7C3AED",
    size: 26,
  },

  "Geographie": {
    library: "MaterialCommunityIcons",
    icon: ["earth"],
    color: ["#059669"],
    bg: "#059669",
    size: 26,
  },

  // HG = Histoire + Geographie  (2 disciplines)
  "HG": {
    library: "MaterialCommunityIcons",
    icon: ["book-clock", "earth"],
    color: ["#7C3AED", "#059669"],
    bg: "#6D28D9",
    size: 22,
  },

  "Philosophie": {
    library: "MaterialCommunityIcons",
    icon: ["head-lightbulb-outline"],
    color: ["#8B5CF6"],
    bg: "#8B5CF6",
    size: 26,
  },

  "ECM": {
    library: "MaterialCommunityIcons",
    icon: ["scale-balance"],
    color: ["#0369A1"],
    bg: "#0369A1",
    size: 26,
  },

  // ─── TECHNOLOGIE & INFORMATIQUE ───────────────────────────────────
  "Informatique": {
    library: "MaterialCommunityIcons",
    icon: ["laptop"],
    color: ["#4F46E5"],
    bg: "#4F46E5",
    size: 26,
  },

  "Technologie": {
    library: "MaterialCommunityIcons",
    icon: ["cog-outline"],
    color: ["#6366F1"],
    bg: "#6366F1",
    size: 26,
  },

  // ─── ARTS & CULTURE ───────────────────────────────────────────────
  "Musique": {
    library: "MaterialCommunityIcons",
    icon: ["music-note"],
    color: ["#EC4899"],
    bg: "#EC4899",
    size: 26,
  },

  "Art": {
    library: "MaterialCommunityIcons",
    icon: ["palette"],
    color: ["#D97706"],
    bg: "#D97706",
    size: 26,
  },

  "Dessin": {
    library: "MaterialCommunityIcons",
    icon: ["draw"],
    color: ["#0891B2"],
    bg: "#0891B2",
    size: 26,
  },

  // ─── SPORT ────────────────────────────────────────────────────────
  "EPS": {
    library: "MaterialCommunityIcons",
    icon: ["run-fast"],
    color: ["#EA580C"],
    bg: "#EA580C",
    size: 26,
  },

  // ─── ECONOMIE & GESTION ───────────────────────────────────────────
  "Economie": {
    library: "MaterialCommunityIcons",
    icon: ["chart-line"],
    color: ["#16A34A"],
    bg: "#16A34A",
    size: 26,
  },

  "Comptabilite": {
    library: "MaterialCommunityIcons",
    icon: ["calculator-variant"],
    color: ["#0F766E"],
    bg: "#0F766E",
    size: 26,
  },

  // ─── AUTRES ───────────────────────────────────────────────────────
  "Religion": {
    library: "MaterialCommunityIcons",
    icon: ["hands-pray"],
    color: ["#A16207"],
    bg: "#A16207",
    size: 26,
  },

  "Sociologie": {
    library: "MaterialCommunityIcons",
    icon: ["account-group-outline"],
    color: ["#7E22CE"],
    bg: "#7E22CE",
    size: 26,
  },
};


export {saveData, loadData, matiereConfig, deleteData, getInfos, saveInfos, checkKey, userHistory};
