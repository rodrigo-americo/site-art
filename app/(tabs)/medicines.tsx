import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { supabase } from '../../services/supabase';

export default function MedicinesScreen() {
  const [medicines, setMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    times: '',
    notes: ''
  });

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    try {
      const { data, error } = await supabase
        .from('medicines')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao carregar medicamentos:', error);
        throw error;
      }
      setMedicines(data || []);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao carregar medicamentos');
    }
  };

  const saveMedicine = async () => {
    if (!form.name) {
      Alert.alert('Erro', 'Nome do medicamento é obrigatório');
      return;
    }

    try {
      if (editingId) {
        // EDITAR medicamento existente
        const { error } = await supabase
          .from('medicines')
          .update(form)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Sucesso', 'Medicamento atualizado!');
      } else {
        // NOVO medicamento
        const { error } = await supabase
          .from('medicines')
          .insert([form]);

        if (error) throw error;
        Alert.alert('Sucesso', 'Medicamento salvo!');
      }
      
      await loadMedicines();
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao salvar medicamento');
    }
  };

  const editMedicine = (medicine) => {
    setForm({
      name: medicine.name || '',
      dosage: medicine.dosage || '',
      frequency: medicine.frequency || '',
      times: medicine.times || '',
      notes: medicine.notes || ''
    });
    setEditingId(medicine.id);
    setShowForm(true);
  };

  // FUNÇÃO CORRIGIDA - Agora igual à forceDelete
  const deleteMedicine = async (id) => {
    console.log('Excluindo medicamento ID:', id);
    
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este medicamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Executando exclusão para ID:', id);
              
              const { error } = await supabase
                .from('medicines')
                .delete()
                .eq('id', id);

              console.log('Resultado da exclusão:', error);

              if (error) {
                console.error('Erro do Supabase:', error);
                throw error;
              }

              Alert.alert('Sucesso', 'Medicamento excluído!');
              await loadMedicines();
              
            } catch (error) {
              console.error('Erro completo:', error);
              Alert.alert('Erro', 'Falha ao excluir medicamento');
            }
          }
        }
      ]
    );
  };

  // FUNÇÃO ALTERNATIVA - Delete forçado (manter por enquanto)
  const forceDeleteMedicine = async (id) => {
    try {
      console.log('Force delete para medicamento ID:', id);
      
      const { error } = await supabase
        .from('medicines')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro force delete:', error);
        throw error;
      }

      Alert.alert('Sucesso', 'Medicamento excluído com force delete!');
      await loadMedicines();
    } catch (error) {
      Alert.alert('Erro', 'Force delete também falhou');
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      dosage: '',
      frequency: '',
      times: '',
      notes: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const getFormTitle = () => {
    return editingId ? '✏️ Editar Medicamento' : '💊 Novo Medicamento';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💊 Meus Medicamentos</Text>

      {!showForm ? (
        <>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
            <Text style={styles.addButtonText}>+ Adicionar Medicamento</Text>
          </TouchableOpacity>

          <FlatList
            data={medicines}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.medicineItem}>
                <View style={styles.medicineHeader}>
                  <Text style={styles.medicineName}>{item.name}</Text>
                  <View style={styles.medicineActions}>
                    <TouchableOpacity 
                      style={styles.editButton}
                      onPress={() => editMedicine(item)}
                    >
                      <Text style={styles.editText}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteMedicine(item.id)}
                    >
                      <Text style={styles.deleteText}>🗑️</Text>
                    </TouchableOpacity>
                    {/* Botão alternativo para debug - pode remover depois */}
                    <TouchableOpacity 
                      style={styles.forceDeleteButton}
                      onPress={() => forceDeleteMedicine(item.id)}
                    >
                      <Text style={styles.forceDeleteText}>💥</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.medicineDetails}>
                  {item.dosage ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Dosagem: </Text>
                      <Text style={styles.detailValue}>{item.dosage}</Text>
                    </View>
                  ) : null}
                  
                  {item.frequency ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Frequência: </Text>
                      <Text style={styles.detailValue}>{item.frequency}</Text>
                    </View>
                  ) : null}
                  
                  {item.times ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Horários: </Text>
                      <Text style={styles.detailValue}>{item.times}</Text>
                    </View>
                  ) : null}
                  
                  {item.notes ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Observações: </Text>
                      <Text style={styles.detailValue}>{item.notes}</Text>
                    </View>
                  ) : null}
                </View>
                
                <Text style={styles.createdDate}>
                  Adicionado em: {new Date(item.created_at).toLocaleDateString('pt-BR')}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>💊</Text>
                <Text style={styles.emptyText}>Nenhum medicamento cadastrado</Text>
                <Text style={styles.emptySubtext}>
                  Adicione seus primeiros medicamentos para começar o acompanhamento
                </Text>
              </View>
            }
          />
        </>
      ) : (
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>{getFormTitle()}</Text>
          
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Nome do medicamento *"
              value={form.name}
              onChangeText={(text) => setForm({...form, name: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Dosagem (ex: 50mg, 100mg)"
              value={form.dosage}
              onChangeText={(text) => setForm({...form, dosage: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Frequência (ex: 3x ao dia, 1x por semana)"
              value={form.frequency}
              onChangeText={(text) => setForm({...form, frequency: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Horários (ex: 08:00, 14:00, 20:00)"
              value={form.times}
              onChangeText={(text) => setForm({...form, times: text})}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observações (opcional)"
              value={form.notes}
              onChangeText={(text) => setForm({...form, notes: text})}
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.formButtons}>
              <TouchableOpacity 
                style={[styles.saveButton, editingId && styles.editButtonStyle]} 
                onPress={saveMedicine}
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
  medicineItem: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 10, 
    borderWidth: 1, 
    borderColor: '#ddd',
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  medicineName: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  medicineActions: {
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
  medicineDetails: {
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  detailLabel: {
    fontWeight: '600',
    color: '#333',
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  createdDate: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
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