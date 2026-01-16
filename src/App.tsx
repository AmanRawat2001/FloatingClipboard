import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Modal,
  StatusBar,
  DeviceEventEmitter,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet from '@gorhom/bottom-sheet';
import FloatingBubbleModule from './modules/FloatingBubbleModule';
import { DataService, ClipboardItem } from './services/DataService';
import { DataBottomSheet } from './components/DataBottomSheet';

function App(): React.JSX.Element {
  const [items, setItems] = useState<ClipboardItem[]>([]);
  const [isServiceRunning, setIsServiceRunning] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ClipboardItem | null>(null);
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  
  const bottomSheetRef = useRef<BottomSheet>(null);

  useEffect(() => {
    loadItems();
    checkServiceStatus();
    setupBubbleListener();
  }, []);

  const loadItems = async () => {
    const savedItems = await DataService.getAllItems();
    setItems(savedItems);
  };

  const checkServiceStatus = async () => {
    const running = await FloatingBubbleModule.isServiceRunning();
    setIsServiceRunning(running);
  };

  const setupBubbleListener = () => {
    // Listen for bubble clicks from native side
    const subscription = DeviceEventEmitter.addListener(
      'onBubbleClick',
      () => {
        bottomSheetRef.current?.expand();
      }
    );

    // Setup native callback
    const checkInterval = setInterval(async () => {
      const running = await FloatingBubbleModule.isServiceRunning();
      if (running) {
        // Trigger bottom sheet when bubble is clicked
        bottomSheetRef.current?.snapToIndex(0);
      }
    }, 500);

    return () => {
      subscription.remove();
      clearInterval(checkInterval);
    };
  };

  const handleStartService = async () => {
    const hasPermission = await FloatingBubbleModule.checkOverlayPermission();
    
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'This app needs overlay permission to display the floating button.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Grant Permission',
            onPress: async () => {
              await FloatingBubbleModule.requestOverlayPermission();
              Alert.alert(
                'Permission Requested',
                'Please enable the overlay permission and come back to start the service.',
                [{ text: 'OK' }]
              );
            },
          },
        ]
      );
      return;
    }

    await FloatingBubbleModule.startFloatingBubble();
    setIsServiceRunning(true);
    Alert.alert(
      'Service Started',
      'The floating button is now active. You can minimize the app and use it from other apps.'
    );
  };

  const handleStopService = async () => {
    await FloatingBubbleModule.stopFloatingBubble();
    setIsServiceRunning(false);
  };

  const handleAddItem = async () => {
    if (!label.trim() || !value.trim()) {
      Alert.alert('Error', 'Please fill in both label and value');
      return;
    }

    try {
      if (editingItem) {
        const updatedItems = await DataService.updateItem(editingItem.id, label, value);
        setItems(updatedItems);
      } else {
        const updatedItems = await DataService.addItem(label, value);
        setItems(updatedItems);
      }
      
      setShowAddModal(false);
      setLabel('');
      setValue('');
      setEditingItem(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to save item');
    }
  };

  const handleEditItem = (item: ClipboardItem) => {
    setEditingItem(item);
    setLabel(item.label);
    setValue(item.value);
    setShowAddModal(true);
  };

  const handleDeleteItem = (item: ClipboardItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedItems = await DataService.deleteItem(item.id);
            setItems(updatedItems);
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: ClipboardItem }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemContent}>
        <Text style={styles.itemLabel}>{item.label}</Text>
        <Text style={styles.itemValue} numberOfLines={2}>
          {item.value}
        </Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditItem(item)}>
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteItem(item)}>
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Floating Clipboard</Text>
          <Text style={styles.headerSubtitle}>
            {items.length} item{items.length !== 1 ? 's' : ''} saved
          </Text>
        </View>

        <View style={styles.serviceControl}>
          {isServiceRunning ? (
            <TouchableOpacity
              style={[styles.serviceButton, styles.stopButton]}
              onPress={handleStopService}>
              <Text style={styles.serviceButtonText}>🛑 Stop Floating Button</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.serviceButton, styles.startButton]}
              onPress={handleStartService}>
              <Text style={styles.serviceButtonText}>▶️ Start Floating Button</Text>
            </TouchableOpacity>
          )}
          {isServiceRunning && (
            <Text style={styles.serviceStatus}>
              ✅ Service is running - Tap the floating button from any app
            </Text>
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Data Items</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}>
            <Text style={styles.addButtonText}>+ Add New</Text>
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No items yet</Text>
            <Text style={styles.emptySubtext}>
              Add your frequently used data like name, phone, vehicle number, etc.
            </Text>
          </View>
        ) : (
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
          />
        )}

        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent
          onRequestClose={() => {
            setShowAddModal(false);
            setEditingItem(null);
            setLabel('');
            setValue('');
          }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </Text>
              
              <TextInput
                style={styles.input}
                placeholder="Label (e.g., Phone Number)"
                value={label}
                onChangeText={setLabel}
                placeholderTextColor="#999"
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Value (e.g., +1 234 567 8900)"
                value={value}
                onChangeText={setValue}
                multiline
                numberOfLines={3}
                placeholderTextColor="#999"
              />
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddModal(false);
                    setEditingItem(null);
                    setLabel('');
                    setValue('');
                  }}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleAddItem}>
                  <Text style={styles.saveButtonText}>
                    {editingItem ? 'Update' : 'Save'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <DataBottomSheet
          ref={bottomSheetRef}
          items={items}
          onClose={() => bottomSheetRef.current?.close()}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  serviceControl: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  serviceButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  serviceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  serviceStatus: {
    marginTop: 12,
    textAlign: 'center',
    color: '#4CAF50',
    fontSize: 14,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  itemContent: {
    marginBottom: 12,
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemValue: {
    fontSize: 14,
    color: '#666',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#2196F3',
  },
  deleteButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default App;
