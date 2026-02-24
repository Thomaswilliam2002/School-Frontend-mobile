import { StyleSheet,Text, View, ImageBackground, ScrollView, Platform,
    Image,
} from "react-native";
import AwesomeAlert from 'react-native-awesome-alerts';
import { API_URL } from '../config/env';
import { loadData } from '../config/script';
import { useQuery } from "@tanstack/react-query";
import Icon from 'react-native-vector-icons/Ionicons';
import React, { useState, useEffect } from 'react';

export default function EmploitBox(){
  const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
  const [user, setUser] = useState(null);
  const [idSchool, setIdSchool] = useState(null);
  const [id, setId] = useState(null);
  const [annee, setAnnee] = useState(null);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    const fetchStorageData = async () => {
        const result = await loadData(); // ✅ On attend la résolution
        setUser(result);

        // Extraction des IDs basée sur ta structure JSON réelle
        // Rappel : pas de .inscrit d'après ton log précédent
        setIdSchool(result.etablissement?.id_etab);
        setAnnee(result.disponible?.annee_scolaire?.nom);
        setId(result.disponible?.id_disponible);
    };
    fetchStorageData();

  }, []);

  console.log("user",user)
    // React Query : fetch des données
  const fetchEmploi = async ({queryKey}) => {
    try{
      const [_key, idSchool, annee, id] = queryKey;
      const response = await fetch(`${API_URL}/api/emploiDuTempsClasseEtablissement/${idSchool}/${annee}/${id}/`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Erreur serveur");
      }
  
      const data = await response.json();
      return data.data || [];
    }
    catch(err){
      if (err instanceof TypeError) {
        throw new Error("Vérifiez votre connexion internet");
      }
      else {
        throw new Error("Une erreur est survenue");
      }
    }
  };

  // React Query
  // tu veux renomer les variables isLoading, isError, error en loading, showError, errorMsg suivant la sintaxe suivante :
  // const { data: emploi = [], isLoading: loading, isError: showError, error: errorMsg } = useQuery(['emploi', idSchool, annee, id], fetchEmploi); 
  //const { data: emploi, isLoading: loading, isError: erreur, error: detailsErreur } = useQuery('clé', fetchEmploi);
  // enable est une option de useQuery qui permet de lancer la requête seulement si enabled est vrai autremanent elle ne va pas lancer la requête: isLoading = false; isError = false; data = []
  const { data: emploi = [], isLoading, isError, error } = useQuery({
    queryKey: ['emploi', idSchool, annee, id],
    queryFn: fetchEmploi,
    enabled: !!idSchool && !!annee && !!id,
    staleTime: Infinity, // infini de temps de mise en cache; la donnee sera toujours mise à jour;staleTime: Infinity si tu veux que les données ne soient jamais re-fetchées automatiquement sauf via WebSocket.
    refetchOnWindowFocus: false, //Empêcher le refresh quand on revient sur l’écran
    keepPreviousData: true,

    // 🚫 Empêche tous les refresh auto
    refetchOnReconnect: false, // Empêcher le refresh quand le réseau revient
    refetchOnMount: false, //Empêcher le refresh quand le composant se remonte
  });
  console.log("emploi",emploi)

  useEffect(() => {
    if (isError) {
      setShowError(true);
    }
  }, [isError]);

  return (
      <ScrollView
            style={{ flex: 1, backgroundColor: "#00353F" }}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
      >
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: "#00353F" }}>
          
            {jours.map((jour) => (
              <View key={jour} className="mb-6" style={{ marginVertical: 16, backgroundColor: "#606C5A", marginHorizontal: 18, borderRadius: 10 }}>
                {/* En-tête du jour */}
                <View style={{ paddingVertical: 10 }}>
                  <Text style={{ fontSize: 18, fontWeight: "bold", textAlign: "center", textTransform: "uppercase" }}>
                    {jour}
                  </Text>
                </View>

                {/* On parcourt le dictionnaire : [Matière, {Jour: Heure}] */}
                {Object.entries(emploi || {}).map(([matiere, planningMatiere], index) => {
                  const horaire = planningMatiere[jour];

                  // Si la matière n'a pas de cours ce jour-là, on ne l'affiche pas
                  // if (!horaire) return null;

                  return (
                    <View 
                      key={`${jour}-${matiere}`} 
                      className="p-4 m-4 flex-col justify-center items-center rounded-[16px] bg-[#5e9693] shadow-md"
                      style={{ marginBottom: 10, padding: 16, flexDirection: "column", justifyContent: "center", alignItems: "center", borderRadius: 16, backgroundColor: "#5e9693", boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)" }}
                    >
                      {/* Nom de la matière */}
                      <Text className="pb-2 text-[18px] font-bold text-white underline" style ={{ fontSize: 18, fontWeight: "bold", color: "white", textDecoration: "underline" }}>
                        {matiere}
                      </Text>

                      {/* Bloc de l'heure */}
                      <View className="p-3 w-full flex-row justify-center items-center rounded-[12px] bg-[#e1f6e8]" style={{ padding: 12, width: "100%", flexDirection: "row", justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: "#e1f6e8" }}>
                        <Text className="text-[16px] font-bold text-[#3d6361]" style={{ fontSize: 16, fontWeight: "bold", color: "#3d6361" }}>
                          {horaire}
                        </Text>
                      </View>
                    </View>
                  );
                })}

                {Object.values(emploi || {}).every(p => !p[jour]) && (
                  <View  
                  className="p-4 m-4 flex-col justify-center items-center rounded-[16px] bg-[#5e9693] shadow-md"
                  style={{ margin: 10, padding: 16, flexDirection: "column", justifyContent: "center", alignItems: "center", borderRadius: 16, backgroundColor: "#5e9693", boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)" }}
                >
                  {/* Nom de la matière */}
                  <Text className="pb-2 text-[18px] font-bold text-white underline" style ={{ fontSize: 18, fontWeight: "bold", color: "white", textDecoration: "underline" }}>
                    Mathematique
                  </Text>

                  {/* Bloc de l'heure */}
                  <View className="p-3 w-full flex-row justify-center items-center rounded-[12px] bg-[#e1f6e8]" style={{ padding: 12, width: "100%", flexDirection: "row", justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: "#e1f6e8" }}>
                    <Text className="text-[16px] font-bold text-[#3d6361]" style={{ fontSize: 16, fontWeight: "bold", color: "#3d6361" }}>
                    10h:00 - 11h:00
                    </Text>
                  </View>
                </View>
                )}

              </View>
            ))}
            
          <AwesomeAlert
            show={isLoading}
            showProgress={true}
            title="Chargement"
            message="Récupération de vos données..."
            closeOnTouchOutside={false}
            closeOnHardwareBackPress={false}
            progressColor="#123456"
            progressSize="large"
          />
          <AwesomeAlert
            show={showError}
            title="Erreur"
            message={error?.message || "Impossible de récupérer les données"}
            showConfirmButton={true}
            confirmText="OK"
            onConfirmPressed={() => setShowError(false)}
            confirmButtonColor="#DD6B55"
            // titleStyle = {{ fontSize: 22, fontWeight: 'bold', color: '#333' }}
            // messageStyle = {{ textAlign: 'center', color: '#666' }}
            // contentContainerStyle = {{ borderRadius: 20, padding: 20 }}
            // onConfirmPressed={() => setShowError(false)}

            // --- CUSTOMISATION AVEC ICÔNE ---
            useNativeDriver={true} // Pour des animations fluides
            customView={
              <View style={{ alignItems: 'top', justifyContent: 'center' }}>
                <Icon 
                  name="close-circle-outline" 
                  size={60} 
                  color="#DD6B55" 
                  style={{ marginBottom: 10 }} 
                />
              </View>
            }
          />
      </View>
      </ScrollView>
  )
}