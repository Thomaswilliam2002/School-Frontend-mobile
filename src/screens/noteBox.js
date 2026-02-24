import { StyleSheet,Text, View, ImageBackground, ScrollView, Platform,
    Image
} from "react-native";
import { API_URL } from '../config/env';
import { showMessage } from "react-native-flash-message";
import AwesomeAlert from 'react-native-awesome-alerts';
import {loadData} from '../config/script';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/Ionicons';
import React, { useState, useEffect } from 'react';

export default function NoteBox(){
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

    const fetchNotes = async ({queryKey}) => {
        try{
          const [_key, idSchool, annee, id] = queryKey;
          const response = await fetch(`${API_URL}/api/notesEleveView/${idSchool}/${annee}/${id}/`);
    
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

    const { data: notes = [], isLoading, isError, error } = useQuery({
        queryKey: ['notes', idSchool, annee, id],
        queryFn: fetchNotes,
        enabled: !!idSchool && !!annee && !!id,
        staleTime: Infinity, // infini de temps de mise en cache; la donnee sera toujours mise à jour;staleTime: Infinity si tu veux que les données ne soient jamais re-fetchées automatiquement sauf via WebSocket.
        refetchOnWindowFocus: false,
        keepPreviousData: true,
    });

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

    console.log("notes",notes)

    const styles = StyleSheet.create({
        container: { flex: 1, backgroundColor: '#f4f7f6', padding: 10 },
        matiereSection: { marginBottom: 25 },
        matiereHeader: { 
          fontSize: 20, 
          fontWeight: 'bold', 
          color: '#fff', 
          backgroundColor: '#123456', 
          padding: 10, 
          borderRadius: 5,
          textAlign: 'center'
        },
        periodeContainer: { marginTop: 10, paddingHorizontal: 5 },
        periodeTitle: { fontSize: 16, fontWeight: '700', color: '#2ebfd4', marginBottom: 5 },
        
        // Styles du Tableau
        table: { 
          backgroundColor: '#fff', 
          borderRadius: 8, 
          overflow: 'hidden', 
          borderWidth: 1, 
          borderColor: '#ddd' 
        },
        tableRowHeader: { 
          flexDirection: 'row', 
          backgroundColor: '#e9ecef', 
          borderBottomWidth: 1, 
          borderBottomColor: '#ddd' 
        },
        tableRow: { 
          flexDirection: 'row', 
          borderBottomWidth: 1, 
          borderBottomColor: '#eee', 
          paddingVertical: 8 
        },
        cell: { flex: 1, textAlign: 'center', fontSize: 13, color: '#333' },
        headerText: { fontWeight: 'bold', color: '#555' },
        
        // Ligne de résultat (Moyenne finale)
        resultRow: { 
          flexDirection: 'row', 
          justifyContent: 'space-between', 
          backgroundColor: '#f1fcfd', 
          padding: 10 
        },
        resultCellLabel: { fontWeight: 'bold', color: '#123456' },
        resultCellValue: { fontWeight: 'bold', color: '#2ebfd4', fontSize: 16 }
      });
    return (
        <View className=" rounded-[16] m-4" style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
            <ScrollView style={styles.container}>
            {Object.entries(notes).map(([matiereNom, periodes]) => (
                <View key={matiereNom} style={styles.matiereSection}>
                <Text style={styles.matiereHeader}>{matiereNom}</Text>

                {Object.entries(periodes).map(([periodeNum, details]) => (
                    <View key={periodeNum} style={styles.periodeContainer}>
                    <Text style={styles.periodeTitle}>Période {periodeNum}</Text>
                    
                    {/* Le Tableau pour cette période */}
                    <View style={styles.table}>
                        <View style={styles.tableRowHeader}>
                        <Text style={[styles.cell, styles.headerText]}>Type</Text>
                        <Text style={[styles.cell, styles.headerText]}>Notes</Text>
                        <Text style={[styles.cell, styles.headerText]}>Calcul</Text>
                        </View>

                        {/* Ligne Interros */}
                        <View style={styles.tableRow}>
                        <Text style={styles.cell}>Interros</Text>
                        <Text style={styles.cell}>{details.interro.notes.join(' | ')}</Text>
                        <Text style={styles.cell}>Moy: {details.interro.moyenne}</Text>
                        </View>

                        {/* Ligne Devoirs */}
                        <View style={styles.tableRow}>
                        <Text style={styles.cell}>Devoirs</Text>
                        <Text style={styles.cell}>{details.devoir.notes.join(' | ')}</Text>
                        <Text style={styles.cell}>Somme: {details.devoir.somme}</Text>
                        </View>

                        {/* Ligne Résultat Final */}
                        <View style={styles.resultRow}>
                        <Text style={styles.resultCellLabel}>Moyenne Période (Coeff: {details.coeff})</Text>
                        <Text style={styles.resultCellValue}>{details.moyenne} / 20</Text>
                        </View>
                    </View>
                    </View>
                ))}
                </View>
            ))}
            </ScrollView>
            {/* <View className="m-4 p-4 bg-[#51808f] rounded-[20]">
                <Text className="text-center font-bold text-[20px]">1er Trimestre</Text>
            </View>
            <View className="m-4 flex justify-center items-center">
                <View className="w-full p-4 border">
                    <Text className="text-center font-bold font-[20px]">Interrogation</Text>
                </View>
                <View className="w-full flex flex-row justify-around items-center border">
                    <Text className="flex-1 border-r text-center p-4 ">1ere</Text>
                    <Text className="flex-1 border-r text-center p-4 ">2eme</Text>
                    <Text className="flex-1 border-r text-center p-4 ">3eme</Text>
                    <Text className="flex-1 text-center ">Moy</Text>
                </View>
                <View className="w-full flex flex-row justify-around items-center border">
                    <Text className="flex-1 border-r text-center p-4">05,o6</Text>
                    <Text className="flex-1 border-r text-center p-4">17</Text>
                    <Text className="flex-1 border-r text-center p-4">12</Text>
                    <Text className="flex-1 text-center">11,54</Text>
                </View>
            </View> */}
            {/* <View className="m-4">
                <View className="flex-1 flex-row p-2 items-center">
                    <Text className="font-bold text-[16px]">Moyenne General : </Text>
                    <Text>12,34</Text>
                </View>
                <View className="flex-1 flex-row p-2  items-center">
                    <Text className="font-bold text-[16px]">Rang : </Text>
                    <Text>12 eme</Text>
                </View>
                <View className="flex-1 flex-row p-2 items-center">
                    <Text className="font-bold text-[16px]">Plus faible moyenne : </Text>
                    <Text> 6,88</Text>
                </View> 
                <View className="flex-1 flex-row p-2 items-center">
                    <Text className="font-bold text-[16px]">Plus forte moyenne : </Text>
                    <Text>16,99</Text>
                </View>
                <View className="flex-1 flex-row p-2 items-center">
                    <Text className="font-bold text-[16px]">Observation : </Text>
                    <Text>Peux faire mieux</Text>
                </View>
            </View> */}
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