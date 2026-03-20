import { StyleSheet,Text, View, ImageBackground, ScrollView, Platform,
    Image, ImageSourcePropType
} from "react-native";
import { useState, useEffect } from "react";
import {loadData} from '../config/script';
export default function ProfilBox() {
    const [donner, setDonner] = useState(null);

    useEffect(() => {
    const fetchStorageData = async () => {
        const result = await loadData(); // ✅ On attend la résolution
        setDonner(result);
    };
    fetchStorageData();
    }, []);

    if (!donner) {
        return (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#00353F" }}>
            <Text style={{ color: "white", fontSize: 18 }}>Chargement...</Text>
          </View>
        );
    }

    // console.log(donner);
    const infos = ['Matricule', 'Nom', 'Prénom', 'Date de naissance', 'Sexe', 'Parent 1', 'Tel 1', 'Email 1', 'Parent 2', 'Tel 2', 'Email 2', 'Adresse'];
    const indexInfo = [2,1,3,5,4,6,7,10,8,9,11,12];
    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: "#00353F" }}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
        >
            <View style={{ flex: 1, justifyContent: "center", backgroundColor: "#00353F" }}>
                {/* Section Image */}
                <View style={{ margin: 6, alignItems: "center", justifyContent: "center", padding: 10 }}>
                    <Image 
                    style={{ height: 200, width: 200, borderRadius: 100, margin: 24 }}
                    source={{ uri: donner ? donner?.eleve?.photo_url : "https://cdn-icons-png.flaticon.com/512/149/149071.png" }} 
                    />
                </View>

                {/* Carte d'informations */}
                <ScrollView
                    style={{ flex: 1}}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                >
                    <View style={{ margin: 16, padding: 20, backgroundColor: "#7DC2A5", borderRadius: 16 }}>
                        {
                            Object.entries(donner?.eleve || {}).map(([donnee, valeur], index) => {
                                for (let i = 0; i < indexInfo.length; i++) {
                                    if (indexInfo[i] === index) {
                                        return (
                                            <View key={index} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                                                <Text style={{ fontWeight: 'bold', fontSize: 18 }}>{infos[i]}: </Text>
                                                <Text style={{ fontSize: 18, flex: 1 }}>
                                                    {donner ? `${valeur}` : "Chargement..."} 
                                                </Text>
                                            </View>
                                        )
                                    }
                                }
                            })
                        }
                        <View key={"classe"} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Classe: </Text>
                            <Text style={{ fontSize: 18, flex: 1 }}>
                                {donner ? `${donner.disponible.classe.nom} (${donner.disponible.classe.nom})` : "Chargement..."} 
                            </Text>
                        </View>
                        <View key={"niveau"} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Niveau d'etude: </Text>
                            <Text style={{ fontSize: 18, flex: 1 }}>
                                {donner ? `${donner.disponible.classe.niveau.nom}` : "Chargement..."} 
                            </Text>
                        </View>
                        <View key={"etablissement"} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Etablissement: </Text>
                            <Text style={{ fontSize: 18, flex: 1 }}>
                                {donner ? `${donner.disponible.etablissement.nom}` : "Chargement..."} 
                            </Text>
                        </View>
                        <View key={"adresse"} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Adresse de l'etablissement: </Text>
                            <Text style={{ fontSize: 18, flex: 1 }}>
                                {donner ? `${donner.disponible.etablissement.adresse}` : "Chargement..."} 
                            </Text>
                        </View>
                        <View key={"annee"} style={{ flexDirection: "row", marginBottom: 10, alignItems: "flex-start" }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Année scolaire: </Text>
                            <Text style={{ fontSize: 18, flex: 1 }}>
                                {donner ? `${donner.disponible.annee_scolaire.nom}` : "Chargement..."} 
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </View>
        </ScrollView>
    )
}