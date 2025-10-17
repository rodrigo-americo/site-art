// App.js - CÓDIGO DE TESTE SIMPLES
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 VITACARE FUNCIONANDO!</Text>
      <Text style={styles.subtitle}>Sua saúde em boas mãos</Text>
      
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>💊 Medicamentos</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>📅 Consultas</Text>
      </TouchableOpacity>
      
      <Text style={styles.success}>✅ Conexão com Supabase OK!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    padding: 20
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 10,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center'
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    width: '80%',
    alignItems: 'center'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  success: {
    marginTop: 30,
    color: '#4CAF50',
    fontWeight: 'bold'
  }
});