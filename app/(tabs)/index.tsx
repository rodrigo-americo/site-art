// app/(tabs)/index.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const menuItems = [
    { 
      title: '💊 Medicamentos', 
      description: 'Gerencie seus remédios e horários',
      screen: '/medicines',
      icon: 'medical',
      color: '#2196F3'
    },
    { 
      title: '📅 Consultas & Exames', 
      description: 'Agende e acompanhe seus compromissos',
      screen: '/appointments', 
      icon: 'calendar',
      color: '#4CAF50'
    },
    { 
      title: '📄 Documentos', 
      description: 'Armazene laudos e resultados',
      screen: '/documents',
      icon: 'document-text',
      color: '#FF9800'
    },
    { 
      title: '📊 Relatórios', 
      description: 'Visualize seu histórico de saúde',
      screen: '/reports',
      icon: 'stats-chart',
      color: '#9C27B0'
    }
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>VitaCare</Text>
        <Text style={styles.subtitle}>Sua saúde em primeiro lugar</Text>
      </View>

      {/* Cards de Funcionalidades */}
      <View style={styles.menuGrid}>
        {menuItems.map((item, index) => (
          <Link href={item.screen} key={index} asChild>
            <TouchableOpacity style={styles.menuCard}>
              <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                <Ionicons name={item.icon} size={24} color="white" />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      {/* Resumo Rápido */}
      <View style={styles.summarySection}>
        <Text style={styles.sectionTitle}>Resumo do Dia</Text>
        
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Ionicons name="medical" size={20} color="#2196F3" />
            <Text style={styles.summaryText}>Medicamentos para hoje: 3</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Ionicons name="calendar" size={20} color="#4CAF50" />
            <Text style={styles.summaryText}>Próxima consulta: 15/12</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <Ionicons name="document" size={20} color="#FF9800" />
            <Text style={styles.summaryText}>Documentos: 5</Text>
          </View>
        </View>
      </View>

      {/* Dica do Dia */}
      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>💡 Dica de Saúde</Text>
        <Text style={styles.tipText}>
          Beba pelo menos 2 litros de água por dia e mantenha uma alimentação balanceada para uma saúde melhor!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginBottom: 25,
  },
  menuCard: {
    backgroundColor: 'white',
    width: '48%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  menuDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  tipCard: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1976D2',
  },
  tipText: {
    fontSize: 14,
    color: '#455A64',
    lineHeight: 20,
  },
});