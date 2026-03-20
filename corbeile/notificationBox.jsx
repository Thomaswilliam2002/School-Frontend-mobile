import { StyleSheet,Text, View, ImageBackground, ScrollView, Platform,
    Image
} from "react-native";
import { Divider } from "react-native-paper";
import { useQuery } from '@tanstack/react-query';
import AwesomeAlert from 'react-native-awesome-alerts';
import { API_URL } from '../src/config/env';
import { loadData } from '../src/config/script';
import Icon from 'react-native-vector-icons/Ionicons';

export default function NotificationBox(){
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

    const fetchNotification = async ({queryKey}) => {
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

    const { data: notifs = [], isLoading, isError, error } = useQuery({
        queryKey: ['notifications', idSchool, annee, id],
        queryFn: fetchNotification,
        enabled: !!idSchool && !!annee && !!id,
        staleTime: Infinity, // infini de temps de mise en cache; la donnee sera toujours mise à jour;staleTime: Infinity si tu veux que les données ne soient jamais re-fetchées automatiquement sauf via WebSocket.
        refetchOnWindowFocus: false,
        keepPreviousData: true,
    });

    console.log("notifs",notifs)

    useEffect(() => {
        if (isError) {
        setShowError(true);
        setLoading(false);
        }
    }, [isError]);
    useEffect(() => {
        if (isLoading) {
        setLoading(true);

        }
    }, [isLoading]);

    return (
        <View className="m-6 flex justify-center items-center bg-[#8be6d8] rounded-[16px]">
          {notifs.map((notif, index) => (
              <View className="m-3 bg-[#fff6df] rounded-[10]">
                  <Text className="p-2  text-center font-bold text-[18px]">{notif.objet}</Text>
                  <Divider className="mx-6"/>
                  <Text className="p-2 text-center text-[16px]">
                      {notif.contenu ? notif.contenu : "🤓Lorem ipsum dolor, sit amet consectetur 😂 adipisicing elit.Enim vero fugiat neque illum deserunt, ipsa at quaerat 🐇 temporibus,eum amet 🤡  🖖🏻 dolorum exercitationem natus ab aut perspiciatis 👊🏻 suscipit inventore iste nobis."}
                  </Text>
                  <Divider className="mx-6"/>
                  <View className="flex-1 flex-row justify-between items-center p-2">
                      <Text>{notif.date}</Text>
                      <Text>{notif.heure}</Text>
                  </View>
              </View>
          ))}
          <AwesomeAlert
            show={loading}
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
    )
}