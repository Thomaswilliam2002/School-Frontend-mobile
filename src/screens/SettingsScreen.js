import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paramètres</Text>
      <Text style={styles.text}>Langue</Text>
      <Text style={styles.text}>Mode sombre</Text>
      <Text style={styles.text}>Taille du texte</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F5F7FA' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 20 },
  text: { fontSize: 16, marginBottom: 10, color: '#374151' },
});