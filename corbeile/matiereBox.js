import { Text, View, ScrollView,} from "react-native";
import { matiereConfig, loadData} from '../config/script';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import AwesomeAlert from 'react-native-awesome-alerts';
import { API_URL } from '../config/env';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Divider } from "react-native-paper";

export default function MatiereBox(){
    const [user, setUser] = useState(null);
    const [idSchool, setIdSchool] = useState(null);
    const [id, setId] = useState(null);
    const [annee, setAnnee] = useState(null);
    const [showError, setShowError] = useState(false);
    const [loading, setLoading] = useState(false);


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
    
    // cree un maping des librairie des icones
    const IconLibraries = {
      Ionicons,
      MaterialCommunityIcons,
    };

    const fetchMatiere = async ({queryKey}) => {
        try{
          const [_key, idSchool, annee, id] = queryKey;
          const response = await fetch(`${API_URL}/api/listeEtablissementClasseCours/${idSchool}/${annee}/${id}/`);
    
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

    const { data: matieres = [], isLoading, isError, error } = useQuery({
        queryKey: ['matieres', idSchool, annee, id],
        queryFn: fetchMatiere,
        enabled: !!idSchool && !!annee && !!id,
        staleTime: Infinity, // infini de temps de mise en cache; la donnee sera toujours mise à jour;staleTime: Infinity si tu veux que les données ne soient jamais re-fetchées automatiquement sauf via WebSocket.
        refetchOnWindowFocus: false,
        keepPreviousData: true,
        // 🚫 Empêche tous les refresh auto
        refetchOnReconnect: false, // Empêcher le refresh quand le réseau revient
        refetchOnMount: false, //Empêcher le refresh quand le composant se remonte
    });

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
        {/* // backgroundColor: '#FBCE9E' */}
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}> 
          {
            matieres.map((matiere, index) => {
              const config = matiereConfig[matiere.matiere.code]

              // fallback si matière non trouvée
              const finalConfig = config || {
                library: "Ionicons",
                icon: ["school-outline"],
                color: ["#6B7280"],
                bg: "#F3F4F6",
                size: 30,
              };

              const IconComponent = IconLibraries[finalConfig.library];

              return(
                <View key={index} style={{
                  width: "90%",
                  backgroundColor: finalConfig.bg, 
                  marginHorizontal: 16, 
                  marginVertical: 8, 
                  padding: 16, 
                  borderRadius: 20,
                  // Petit effet d'ombre pour le côté "cool"
                  elevation: 4, 
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
              }}>
                  {/* ENTÊTE : Icone + Titre */}
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 2 }}>
                      <View style={{ 
                          flexDirection: "row", 
                          backgroundColor: 'rgba(255,255,255,0.2)', 
                          padding: 8, 
                          borderRadius: 12,
                          marginRight: 12 
                      }}>
                          {finalConfig.icon.map((icon, idx) => (
                              <IconComponent key={idx} name={icon} size={24} color={finalConfig.color[idx]} />
                          ))}
                      </View>
                      
                      <View style={{ flex: 1 }}>
                          <Text style={{ 
                              fontSize: 18, 
                              fontWeight: "bold", 
                              color: "white", 
                              lineHeight: 22 
                          }}>
                              {matiere.matiere.nom} ({matiere.matiere.code})
                          </Text>
                      </View>
                  </View>
              
                  {/* SEPARATEUR */}
                  <View style={{ 
                      height: 2,               // Un peu plus fin pour le style
                      backgroundColor: 'rgba(255, 255, 255, 0.3)', // Blanc translucide c'est plus propre que le rouge
                      marginVertical: 12,
                      width: '100%'            // FORCE l'affichage sur toute la largeur
                  }} />
              
                  {/* DETAILS : Prof et Coeff */}
                  <View style={{ gap: 8 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                          <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", fontWeight: "600" }}>Enseignant :</Text>
                          <Text style={{ fontSize: 16, color: "white", fontWeight: "bold" }}>
                              {matiere.enseignant.nom} {matiere.enseignant.prenom}
                          </Text>
                      </View>
              
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                          <Text style={{ fontSize: 15, color: "rgba(255,255,255,0.8)", fontWeight: "600" }}>Coefficient :</Text>
                          <View style={{ backgroundColor: '#FBCE9E', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 8 }}>
                              <Text style={{ fontSize: 16, fontWeight: "bold", color: "#00353F" }}>
                                  {matiere.coefficient || 'N/A'}
                              </Text>
                          </View>
                      </View>
                  </View>
              </View>
              )
            })
          }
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
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons 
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