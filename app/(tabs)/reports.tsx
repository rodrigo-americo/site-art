import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { supabase } from '../../services/supabase';

export default function ReportsScreen() {
  const [medicines, setMedicines] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('30'); // 30 dias

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    try {
      // Carrega medicamentos
      const { data: medsData } = await supabase
        .from('medicines')
        .select('*')
        .order('created_at', { ascending: false });

      // Carrega consultas
      const { data: appsData } = await supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: false });

      // Carrega documentos
      const { data: docsData } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

      setMedicines(medsData || []);
      setAppointments(appsData || []);
      setDocuments(docsData || []);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao carregar dados para relatórios');
    }
  };

  const generateReport = () => {
    const reportData = {
      periodo: selectedPeriod === '30' ? 'Últimos 30 dias' : 
               selectedPeriod === '7' ? 'Última semana' : 'Todo o período',
      totalMedicamentos: medicines.length,
      totalConsultas: appointments.length,
      totalDocumentos: documents.length,
      medicamentos: medicines,
      consultas: appointments,
      documentos: documents,
      dataGeracao: new Date().toLocaleDateString('pt-BR')
    };

    // Simula geração de relatório
    Alert.alert(
      '📊 Relatório Gerado!',
      `Período: ${reportData.periodo}\n` +
      `Medicamentos: ${reportData.totalMedicamentos}\n` +
      `Consultas/Exames: ${reportData.totalConsultas}\n` +
      `Documentos: ${reportData.totalDocumentos}\n\n` +
      `O relatório está pronto para visualização.`,
      [{ text: 'OK' }]
    );
  };

  const getStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const upcomingAppointments = appointments.filter(apt => 
      apt.date >= today
    ).slice(0, 3);

    return {
      totalMeds: medicines.length,
      totalAppointments: appointments.length,
      totalDocs: documents.length,
      upcomingAppointments
    };
  };

  const stats = getStats();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📊 Relatórios de Saúde</Text>

      {/* Filtro de Período */}
      <View style={styles.periodSection}>
        <Text style={styles.sectionTitle}>Período do Relatório</Text>
        <View style={styles.periodButtons}>
          {[
            { label: '7 dias', value: '7' },
            { label: '30 dias', value: '30' },
            { label: 'Todo período', value: 'all' }
          ].map((period) => (
            <TouchableOpacity
              key={period.value}
              style={[
                styles.periodButton,
                selectedPeriod === period.value && styles.periodButtonActive
              ]}
              onPress={() => setSelectedPeriod(period.value)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period.value && styles.periodButtonTextActive
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Estatísticas */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Resumo Geral</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalMeds}</Text>
            <Text style={styles.statLabel}>Medicamentos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalAppointments}</Text>
            <Text style={styles.statLabel}>Consultas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalDocs}</Text>
            <Text style={styles.statLabel}>Documentos</Text>
          </View>
        </View>
      </View>

      {/* Próximas Consultas */}
      {stats.upcomingAppointments.length > 0 && (
        <View style={styles.upcomingSection}>
          <Text style={styles.sectionTitle}>📅 Próximos Compromissos</Text>
          {stats.upcomingAppointments.map((apt, index) => (
            <View key={index} style={styles.appointmentItem}>
              <Text style={styles.aptType}>
                {apt.type === 'consulta' ? '👨‍⚕️ Consulta' : '🔬 Exame'}
              </Text>
              <Text style={styles.aptDate}>📅 {apt.date} {apt.time && `às ${apt.time}`}</Text>
              {apt.doctor && <Text style={styles.aptDoctor}>👨‍⚕️ {apt.doctor}</Text>}
            </View>
          ))}
        </View>
      )}

      {/* Tipos de Relatório */}
      <View style={styles.reportsSection}>
        <Text style={styles.sectionTitle}>Gerar Relatório</Text>
        
        <TouchableOpacity style={styles.reportCard} onPress={generateReport}>
          <Text style={styles.reportIcon}>📋</Text>
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>Relatório Completo</Text>
            <Text style={styles.reportDescription}>
              Inclui todos os medicamentos, consultas e documentos
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.reportCard}>
          <Text style={styles.reportIcon}>💊</Text>
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>Relatório de Medicamentos</Text>
            <Text style={styles.reportDescription}>
              Lista completa dos medicamentos em uso
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.reportCard}>
          <Text style={styles.reportIcon}>📅</Text>
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>Relatório de Consultas</Text>
            <Text style={styles.reportDescription}>
              Histórico de consultas e exames realizados
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Botão Gerar Relatório */}
      <TouchableOpacity style={styles.generateButton} onPress={generateReport}>
        <Text style={styles.generateButtonText}>🖨️ Gerar Relatório Completo</Text>
      </TouchableOpacity>

      {/* Informações */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>💡 Sobre os Relatórios</Text>
        <Text style={styles.infoText}>
          Os relatórios ajudam você e seu médico a acompanhar sua saúde de forma organizada. 
          Compartilhe essas informações em suas consultas.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    padding: 20 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    textAlign: 'center' 
  },
  periodSection: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 15 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 10 
  },
  periodButtons: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  periodButton: { 
    flex: 1, 
    padding: 10, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#ddd', 
    marginHorizontal: 2 
  },
  periodButtonActive: { 
    backgroundColor: '#2196F3', 
    borderColor: '#2196F3' 
  },
  periodButtonText: { 
    color: '#666' 
  },
  periodButtonTextActive: { 
    color: 'white', 
    fontWeight: 'bold' 
  },
  statsSection: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 15 
  },
  statsGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  statCard: { 
    alignItems: 'center', 
    flex: 1 
  },
  statNumber: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#2196F3' 
  },
  statLabel: { 
    fontSize: 12, 
    color: '#666', 
    marginTop: 5 
  },
  upcomingSection: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 15 
  },
  appointmentItem: { 
    backgroundColor: '#F3F4F6', 
    padding: 10, 
    borderRadius: 5, 
    marginBottom: 8 
  },
  aptType: { 
    fontSize: 14, 
    fontWeight: 'bold' 
  },
  aptDate: { 
    fontSize: 12, 
    color: '#666' 
  },
  aptDoctor: { 
    fontSize: 12, 
    color: '#666' 
  },
  reportsSection: { 
    marginBottom: 20 
  },
  reportCard: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 10, 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  reportIcon: { 
    fontSize: 24, 
    marginRight: 15 
  },
  reportInfo: { 
    flex: 1 
  },
  reportTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 2 
  },
  reportDescription: { 
    fontSize: 12, 
    color: '#666' 
  },
  generateButton: { 
    backgroundColor: '#2196F3', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginBottom: 15 
  },
  generateButtonText: { 
    color: 'white', 
    fontWeight: 'bold', 
    fontSize: 16 
  },
  infoCard: { 
    backgroundColor: '#E3F2FD', 
    padding: 15, 
    borderRadius: 10, 
    borderLeftWidth: 4, 
    borderLeftColor: '#2196F3' 
  },
  infoTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 5, 
    color: '#1976D2' 
  },
  infoText: { 
    fontSize: 14, 
    color: '#455A64', 
    lineHeight: 18 
  }
});