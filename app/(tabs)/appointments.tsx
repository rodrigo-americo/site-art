import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { supabase } from '../../services/supabase';

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    type: 'consulta',
    date: '',
    time: '',
    location: '',
    doctor: '',
    notes: ''
  });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        console.error('Erro ao carregar:', error);
        throw error;
      }
      setAppointments(data || []);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao carregar consultas');
    }
  };

  const saveAppointment = async () => {
    if (!form.date || !form.time) {
      Alert.alert('Erro', 'Data e hora são obrigatórios');
      return;
    }

    try {
      if (editingId) {
        // EDITAR consulta existente
        const { error } = await supabase
          .from('appointments')
          .update(form)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Sucesso', 'Consulta/exame atualizado!');
      } else {
        // NOVA consulta
        const { error } = await supabase
          .from('appointments')
          .insert([form]);

        if (error) throw error;
        Alert.alert('Sucesso', 'Consulta/exame agendado!');
      }
      
      await loadAppointments();
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao salvar agendamento');
    }
  };

  const editAppointment = (appointment) => {
    setForm({
      type: appointment.type || 'consulta',
      date: appointment.date || '',
      time: appointment.time || '',
      location: appointment.location || '',
      doctor: appointment.doctor || '',
      notes: appointment.notes || ''
    });
    setEditingId(appointment.id);
    setShowForm(true);
  };

  const deleteAppointment = async (id) => {
    console.log('Tentando excluir ID:', id);
    console.log('Tipo do ID:', typeof id);
    
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este agendamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Executando exclusão para ID:', id);
              
              // Vamos tentar diferentes abordagens
              let result;
              
              // Tentativa 1: Delete normal
              result = await supabase
                .from('appointments')
                .delete()
                .eq('id', id);

              console.log('Resultado da exclusão:', result);

              if (result.error) {
                console.error('Erro do Supabase:', result.error);
                
                // Tentativa 2: Se falhar, tentamos forçar o recarregamento
                await loadAppointments();
                Alert.alert('Aviso', 'Tente novamente');
                return;
              }
              
              Alert.alert('Sucesso', 'Agendamento excluído!');
              await loadAppointments();
              
            } catch (error) {
              console.error('Erro completo:', error);
              Alert.alert('Erro', 'Falha ao excluir. Recarregando lista...');
              await loadAppointments();
            }
          }
        }
      ]
    );
  };

  // FUNÇÃO ALTERNATIVA - Delete forçado
  const forceDeleteAppointment = async (id) => {
    try {
      console.log('Force delete para ID:', id);
      
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro force delete:', error);
        throw error;
      }

      Alert.alert('Sucesso', 'Excluído com force delete!');
      await loadAppointments();
    } catch (error) {
      Alert.alert('Erro', 'Force delete também falhou');
    }
  };

  const resetForm = () => {
    setForm({
      type: 'consulta',
      date: '',
      time: '',
      location: '',
      doctor: '',
      notes: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const getFormTitle = () => {
    return editingId ? '✏️ Editar Agendamento' : '📅 Novo Agendamento';
  };

  const getAppointmentIcon = (type) => {
    return type === 'consulta' ? '👨‍⚕️' : '🔬';
  };

  const getAppointmentTypeName = (type) => {
    return type === 'consulta' ? 'Consulta' : 'Exame';
  };

  const formatAppointmentDate = (date, time) => {
    if (!date) return 'Data não informada';
    return time ? `${date} às ${time}` : date;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📅 Consultas e Exames</Text>

      {!showForm ? (
        <>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
            <Text style={styles.addButtonText}>+ Novo Agendamento</Text>
          </TouchableOpacity>

          <FlatList
            data={appointments}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.appointmentItem}>
                <View style={styles.appointmentHeader}>
                  <View style={styles.appointmentTypeContainer}>
                    <Text style={styles.appointmentIcon}>
                      {getAppointmentIcon(item.type)}
                    </Text>
                    <Text style={styles.appointmentType}>
                      {getAppointmentTypeName(item.type)}
                    </Text>
                  </View>
                  
                  <View style={styles.appointmentActions}>
                    <TouchableOpacity 
                      style={styles.editButton}
                      onPress={() => editAppointment(item)}
                    >
                      <Text style={styles.editText}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteAppointment(item.id)}
                    >
                      <Text style={styles.deleteText}>🗑️</Text>
                    </TouchableOpacity>
                    {/* Botão alternativo para debug */}
                    <TouchableOpacity 
                      style={styles.forceDeleteButton}
                      onPress={() => forceDeleteAppointment(item.id)}
                    >
                      <Text style={styles.forceDeleteText}>💥</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.appointmentDate}>
                  📅 {formatAppointmentDate(item.date, item.time)}
                </Text>
                
                {item.doctor && (
                  <Text style={styles.appointmentDetail}>
                    <Text style={styles.detailLabel}>Médico/Local: </Text>
                    {item.doctor}
                  </Text>
                )}
                
                {item.location && (
                  <Text style={styles.appointmentDetail}>
                    <Text style={styles.detailLabel}>Endereço: </Text>
                    {item.location}
                  </Text>
                )}
                
                {item.notes && (
                  <Text style={styles.appointmentNotes}>
                    <Text style={styles.detailLabel}>Observações: </Text>
                    {item.notes}
                  </Text>
                )}
                
                <Text style={styles.debugInfo}>
                  ID: {item.id} | Tipo: {typeof item.id}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>📅</Text>
                <Text style={styles.emptyText}>Nenhum agendamento</Text>
                <Text style={styles.emptySubtext}>
                  Adicione suas primeiras consultas ou exames
                </Text>
              </View>
            }
          />
        </>
      ) : (
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>{getFormTitle()}</Text>
          
          <View style={styles.form}>
            <Text style={styles.label}>Tipo de Agendamento:</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity 
                style={[styles.typeButton, form.type === 'consulta' && styles.typeButtonActive]}
                onPress={() => setForm({...form, type: 'consulta'})}
              >
                <Text style={form.type === 'consulta' ? styles.typeButtonTextActive : styles.typeButtonText}>
                  👨‍⚕️ Consulta
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.typeButton, form.type === 'exame' && styles.typeButtonActive]}
                onPress={() => setForm({...form, type: 'exame'})}
              >
                <Text style={form.type === 'exame' ? styles.typeButtonTextActive : styles.typeButtonText}>
                  🔬 Exame
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Data (ex: 2024-12-15)"
              value={form.date}
              onChangeText={(text) => setForm({...form, date: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Hora (ex: 14:30)"
              value={form.time}
              onChangeText={(text) => setForm({...form, time: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Médico/Profissional"
              value={form.doctor}
              onChangeText={(text) => setForm({...form, doctor: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Local/Endereço"
              value={form.location}
              onChangeText={(text) => setForm({...form, location: text})}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observações"
              value={form.notes}
              onChangeText={(text) => setForm({...form, notes: text})}
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.formButtons}>
              <TouchableOpacity 
                style={[styles.saveButton, editingId && styles.editButtonStyle]} 
                onPress={saveAppointment}
              >
                <Text style={styles.saveText}>
                  {editingId ? '💾 Atualizar' : '💾 Salvar'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={resetForm}
              >
                <Text style={styles.cancelText}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#f5f5f5' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    textAlign: 'center',
    color: '#2196F3'
  },
  addButton: { 
    backgroundColor: '#2196F3', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginBottom: 20,
  },
  addButtonText: { 
    color: 'white', 
    fontWeight: 'bold',
    fontSize: 16
  },
  appointmentItem: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 10, 
    borderWidth: 1, 
    borderColor: '#ddd',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  appointmentTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  appointmentIcon: {
    fontSize: 16,
    marginRight: 5,
  },
  appointmentType: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#333',
  },
  appointmentActions: {
    flexDirection: 'row',
    gap: 5,
  },
  editButton: {
    padding: 5,
  },
  editText: {
    fontSize: 16,
  },
  deleteButton: {
    padding: 5,
  },
  deleteText: {
    fontSize: 16,
    color: '#f44336'
  },
  forceDeleteButton: {
    padding: 5,
  },
  forceDeleteText: {
    fontSize: 16,
    color: '#FF0000'
  },
  appointmentDate: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
    color: '#2196F3',
  },
  appointmentDetail: {
    fontSize: 14,
    marginBottom: 4,
    color: '#555',
  },
  appointmentNotes: {
    fontSize: 14,
    marginBottom: 8,
    color: '#555',
    fontStyle: 'italic',
  },
  detailLabel: {
    fontWeight: '600',
    color: '#333',
  },
  debugInfo: {
    fontSize: 10,
    color: '#999',
    marginTop: 5,
    fontFamily: 'monospace',
  },
  emptyState: { 
    alignItems: 'center', 
    marginTop: 50 
  },
  emptyIcon: { 
    fontSize: 48, 
    marginBottom: 10 
  },
  emptyText: { 
    fontSize: 16, 
    color: '#666', 
    marginBottom: 5,
    textAlign: 'center'
  },
  emptySubtext: { 
    fontSize: 14, 
    color: '#999', 
    textAlign: 'center' 
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#2196F3'
  },
  label: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 10,
    color: '#333'
  },
  typeButtons: { 
    flexDirection: 'row', 
    marginBottom: 15,
    gap: 10,
  },
  typeButton: { 
    flex: 1, 
    padding: 12, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f8f9fa'
  },
  typeButtonActive: { 
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  typeButtonText: { 
    color: '#666',
    fontWeight: '500'
  },
  typeButtonTextActive: { 
    color: 'white',
    fontWeight: 'bold'
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fafafa'
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  formButtons: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    marginTop: 10,
  },
  saveButton: { 
    backgroundColor: '#4CAF50', 
    padding: 12, 
    borderRadius: 8, 
    flex: 1, 
    marginRight: 8, 
    alignItems: 'center',
  },
  editButtonStyle: {
    backgroundColor: '#FF9800',
  },
  saveText: { 
    color: 'white', 
    fontWeight: 'bold',
    fontSize: 16
  },
  cancelButton: { 
    backgroundColor: '#f44336', 
    padding: 12, 
    borderRadius: 8, 
    flex: 1, 
    marginLeft: 8, 
    alignItems: 'center',
  },
  cancelText: { 
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});