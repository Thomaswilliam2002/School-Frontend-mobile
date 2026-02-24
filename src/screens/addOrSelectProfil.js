import React, { useState } from "react";
import { View, Button, TextInput, Image, Text } from "react-native";
import AwesomeAlert from "react-native-awesome-alerts";
import { showMessage } from "react-native-flash-message";
import { getInfos, loadData, saveData } from "../config/script";

export default function AddOrSelectProfil () {

  const [showAlert, setShowAlert] = useState(false);
  const [code, setCode] = useState("");
  const [matricule, setMatricule] = useState("");
  const [userHistory, setUserHistory] = useState(getInfos("users_history") || []);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showError, setShowError] = useState(false);

  const actifUser = loadData();


  const handleSubmit = async () => {
    if (code === '' || matricule === '') {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    // On affiche le loader
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/loginEleveAndParents/`, {
        method: "POST",
        headers: {"Content-Type" : "application/json"},
        body: JSON.stringify({
          "code": code,
          "matricule": matricule
        }),
      });
      const data = await res.json();
      // On arrête le chargement dès qu'on a une réponse
      setLoading(false);
      if (res.ok) {
        // SUCCÈS : Flash Message (Rapide et élégant)
        showMessage({
          message: "Connexion réussie",
          description: `Bienvenue sur le compte de ${data.data.eleve.nom} ${data.data.eleve.prenom} !`,
          type: "success",
          icon: "success",
        });
        // On sauvegarde les données de l'utilisateur
        saveData(data.data);
        // On sauvegarde l'historique
        userHistory(data.data);
        // On redirige vers l'accueil
        navigation.navigate('MainApp', { user: data.data });
      }
      else {
        // Erreur serveur : On affiche l'alerte d'erreur
        setErrorMsg(data.message);
        setShowError(true);
      }
    } catch (error) {
      // Erreur réseau : On arrête le chargement et on alerte
      setLoading(false);
      setErrorMsg("Impossible de contacter le serveur. Vérifiez votre connexion.");
      setShowError(true);
    }
  }


  const switche = (neewUser) => {
    saveData(neewUser);
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>

        {
            userHistory.map((user, index) => (
                <View className="m-3 flex flex-col align-items-center justify-content-around bg-[#fff6df] rounded-[10]">
                    <View className="flex flex-col align-items-center justify-content-around">
                        <View>
                            <Image className="m-6 h-[200px] w-[200px] rounded-full" source={{uri: user.eleve.photo_url ? user.eleve.photo_url : "https://cdn-icons-png.flaticon.com/512/149/149071.png"}}/>
                        </View>
                        
                        <Text className="p-2 text-center text-[11px]">
                            {user.eleve.nom} {user.eleve.prenom}
                        </Text>
                    </View>

                    <Divider className="mx-6"/>

                    <View className="flex-1 flex-row justify-between items-center p-2">
                        <Text>{user.disponible.classe.code}</Text>
                        <Text>{user.etablissement.nom}</Text>
                    </View>
                    {actifUser && user.id_inscrit === actifUser.id_inscrit ? 
                        <View className="flex-1 flex-row justify-between items-center p-2">
                            <Text className="text-[#ff0000]">Actuellement connecté</Text>
                        </View> : 
                        <Pressable
                            onPress={() => switche(user)}
                            style={({ pressed }) => ({
                                backgroundColor: pressed ? "#ff9900" : "#ffaa33",
                                padding: 12,
                                borderRadius: 8,
                                marginTop: 10
                            })}
                            >
                            <Text style={{ textAlign: "center", fontWeight: "bold" }}>
                                Switcher vers ce profil
                            </Text>
                        </Pressable>
                    }
                </View>
            ))
        }

        <Button className="m-2 right-2" title="Ajouter un eleve" onPress={() => setShowAlert(true)} />

        <AwesomeAlert
            show={showAlert}
            title="Ajouter un eleve"
            showConfirmButton={true}
            showCancelButton={true}
            confirmText="Valider"
            cancelText="Annuler"
            closeOnTouchOutside={false}
            closeOnHardwareBackPress={false}
            onConfirmPressed={handleSubmit}
            onCancelPressed={() => {
                setShowAlert(false);
            }}
            customView={
            <View>
                <TextInput
                    placeholder="Code de l'etablissement"
                    value={code}
                    onChangeText={(text) => setCode(text)} //onChangeText={setCode}
                    className="form-control" //style={{ borderWidth: 1, marginBottom: 10, padding: 10 }}
                />
                <TextInput
                    placeholder="Matricule de l'eleve"
                    value={matricule}
                    onChangeText={(text) => setMatricule(text)}
                    className="form-control"
                />
            </View>
            }
        />

        <AwesomeAlert
            show={loading}
            showProgress={true}
            title="Authentification"
            message="Vérification de vos identifiants..."
            closeOnTouchOutside={false}
            closeOnHardwareBackPress={false}
            progressColor="#123456"
            progressSize="large"
        />

        <AwesomeAlert
            show={showError}
            title="Erreur"
            message={errorMsg}
            showConfirmButton={true}
            confirmText="OK"
            confirmButtonColor="#DD6B55"
            onConfirmPressed={() => setShowError(false)}
        />
    </View>
  );
}