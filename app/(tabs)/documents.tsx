import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  FlatList,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Document {
  id: string;
  user_id: string;
  name: string;
  file_url: string;
  type: string;
  date: string;
  notes: string;
  created_at: string;
}

const DocumentsScreen = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    file_url: '',
    type: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const documentTypes = [
    'PDF',
    'Imagem',
    'Documento',
    'Receita',
    'Exame',
    'Laudo',
    'Outro'
  ];

  // Buscar documentos
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/rest/documents?select=*');
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      } else {
        throw new Error('Erro ao carregar documentos');
      }
    } catch (err) {
      setError('Erro ao carregar documentos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Abrir modal para adicionar/editar
  const handleOpenModal = (document?: Document) => {
    if (document) {
      setEditingDocument(document);
      setFormData({
        name: document.name,
        file_url: document.file_url,
        type: document.type,
        date: document.date,
        notes: document.notes
      });
    } else {
      setEditingDocument(null);
      setFormData({
        name: '',
        file_url: '',
        type: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
    }
    setModalVisible(true);
  };

  // Fechar modal
  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingDocument(null);
  };

  // Salvar documento
  const handleSaveDocument = async () => {
    if (!formData.name || !formData.type) {
      Alert.alert('Erro', 'Nome e tipo são obrigatórios');
      return;
    }

    try {
      const url = editingDocument 
        ? `/rest/documents?id=eq.${editingDocument.id}`
        : '/rest/documents';
      
      const method = editingDocument ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Prefer': editingDocument ? 'return=representation' : 'return=representation'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        await fetchDocuments();
        handleCloseModal();
        Alert.alert('Sucesso', editingDocument ? 'Documento atualizado!' : 'Documento adicionado!');
      } else {
        throw new Error('Erro ao salvar documento');
      }
    } catch (err) {
      Alert.alert('Erro', 'Erro ao salvar documento');
      console.error(err);
    }
  };

  // Excluir documento
  const handleDeleteDocument = (id: string) => {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir este documento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/rest/documents?id=eq.${id}`, {
                method: 'DELETE'
              });

              if (response.ok) {
                await fetchDocuments();
                Alert.alert('Sucesso', 'Documento excluído!');
              } else {
                throw new Error('Erro ao excluir documento');
              }
            } catch (err) {
              Alert.alert('Erro', 'Erro ao excluir documento');
              console.error(err);
            }
          }
        }
      ]
    );
  };

  // Obter ícone baseado no tipo
  const getDocumentIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return 'document-text';
      case 'imagem':
        return 'image';
      case 'documento':
        return 'document';
      case 'receita':
        return 'medical';
      case 'exame':
        return 'fitness';
      case 'laudo':
        return 'clipboard';
      default:
        return 'folder';
    }
  };

  // Obter cor baseado no tipo
  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf': return '#f44336';
      case 'imagem': return '#2196f3';
      case 'documento': return '#03a9f4';
      case 'receita': return '#4caf50';
      case 'exame': return '#ff9800';
      case 'laudo': return '#9c27b0';
      default: return '#757575';
    }
  };

  // Formatar data
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  // Renderizar item da lista
  const renderDocumentItem = ({ item }: { item: Document }) => (
    <View style={styles.documentCard}>
      <View style={styles.documentHeader}>
        <View style={styles.documentInfo}>
          <Ionicons 
            name={getDocumentIcon(item.type) as any} 
            size={24} 
            color={getTypeColor(item.type)} 
          />
          <View style={styles.documentText}>
            <Text style={styles.documentName}>{item.name}</Text>
            <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) }]}>
              <Text style={styles.typeText}>{item.type}</Text>
            </View>
          </View>
        </View>
        <View style={styles.documentActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleOpenModal(item)}
          >
            <Ionicons name="create-outline" size={20} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDeleteDocument(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#f44336" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.documentDate}>
        Data: {formatDate(item.date)}
      </Text>

      {item.file_url && (
        <TouchableOpacity 
          style={styles.openButton}
          onPress={() => {/* Abrir URL - você pode usar Linking.openURL(item.file_url) */}}
        >
          <Text style={styles.openButtonText}>Abrir Documento</Text>
        </TouchableOpacity>
      )}

      {item.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesText}>{item.notes}</Text>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando documentos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.title}>Meus Documentos</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => handleOpenModal()}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de documentos */}
      {documents.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="document-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Nenhum documento encontrado</Text>
          <Text style={styles.emptySubtext}>
            Clique em "Adicionar" para começar
          </Text>
        </View>
      ) : (
        <FlatList
          data={documents}
          renderItem={renderDocumentItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal para adicionar/editar */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingDocument ? 'Editar Documento' : 'Adicionar Documento'}
            </Text>
            <TouchableOpacity onPress={handleCloseModal}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Nome do Documento *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Digite o nome do documento"
            />

            <Text style={styles.label}>URL do Arquivo</Text>
            <TextInput
              style={styles.input}
              value={formData.file_url}
              onChangeText={(text) => setFormData({ ...formData, file_url: text })}
              placeholder="https://..."
            />

            <Text style={styles.label}>Tipo de Documento *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.typeContainer}>
                {documentTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      formData.type === type && styles.typeOptionSelected
                    ]}
                    onPress={() => setFormData({ ...formData, type })}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      formData.type === type && styles.typeOptionTextSelected
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.label}>Data</Text>
            <TextInput
              style={styles.input}
              value={formData.date}
              onChangeText={(text) => setFormData({ ...formData, date: text })}
              placeholder="YYYY-MM-DD"
            />

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Digite observações..."
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={handleCloseModal}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.saveButton,
                (!formData.name || !formData.type) && styles.saveButtonDisabled
              ]}
              onPress={handleSaveDocument}
              disabled={!formData.name || !formData.type}
            >
              <Text style={styles.saveButtonText}>
                {editingDocument ? 'Salvar' : 'Adicionar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
  },
  documentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  documentText: {
    marginLeft: 12,
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  documentActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  documentDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  openButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  openButtonText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  notesContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 80,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f8f9fa',
  },
  typeOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  typeOptionTextSelected: {
    color: '#fff',
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default DocumentsScreen;