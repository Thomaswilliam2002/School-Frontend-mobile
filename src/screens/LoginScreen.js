import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,Alert 
} from 'react-native';
import { showMessage } from "react-native-flash-message";
import AwesomeAlert from 'react-native-awesome-alerts';
import { saveData, saveInfos, userHistory} from '../config/script';
import { API_URL } from '../config/env';

export default function LoginScreen({ navigation }) {
  const [codeEtab, setCodeEtab] = useState('ETAB-JVMN');
  const [matricule, setMatricule] = useState('EL2026RUFB');
  const [loading, setLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  console.log("API_URL", API_URL);

  const handleSubmit = async () => {
    if (codeEtab === '' || matricule === '') {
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
          "code": codeEtab,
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
        setLoading(false);
        // On sauvegarde les données de l'utilisateur
        saveData(data.data);
        console.log('data', data);
        // on sauvegarde le token
        saveInfos("token", data.access);
        // On sauvegarde l'historique
        userHistory(data.data);
        // On redirige vers l'accueil
        navigation.navigate('MainApp', { user: data.data });
      }
      else {
        // Erreur serveur : On affiche l'alerte d'erreur
        setLoading(false);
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

  return (
    <View style={{ flex: 1, backgroundColor: '#123456' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 }}
        >
          {/* Header */}
          <View style={{ marginBottom: 40 }}>
            <Text style={{ color: '#fff', fontSize: 32, fontWeight: 'bold' }}>SaaS Scolaire</Text>
            <Text style={{ color: '#abcde1', textAlign: 'center' }}>Espace Parents</Text>
          </View>

          {/* Formulaire */}
          <View style={{ 
            backgroundColor: '#abcde1', 
            padding: 25, 
            borderRadius: 20, 
            width: '100%',
            maxWidth: 340
          }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#123456', marginBottom: 10 }}>Code de l'Etablissement</Text>
            <TextInput
              placeholder="Identifiant"
              value={codeEtab}
              onChangeText={(text) => setCodeEtab(text)}
              style={{ backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 20 }}
            />

            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#123456', marginBottom: 10 }}>Matricule de l'eleve</Text>
            <TextInput
              placeholder="ex:ETAB-JVMN"
              value={matricule}
              onChangeText={(text) => setMatricule(text)}
              style={{ backgroundColor: '#fff', borderRadius: 10, padding: 15 }}
            />
          </View>

          {/* Bouton */}
          <TouchableOpacity 
            style={{ 
              marginTop: 30, 
              backgroundColor: '#5a6e9c', 
              padding: 20, 
              borderRadius: 15, 
              width: '100%',
              maxWidth: 340 
            }}
            onPress={handleSubmit} //navigation.navigate('MainApp')
          >
            <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
              SE CONNECTER
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      {/* ALERTE DE CHARGEMENT */}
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