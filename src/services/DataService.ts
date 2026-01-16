import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ClipboardItem {
  id: string;
  label: string;
  value: string;
  createdAt: string;
}

const STORAGE_KEY = '@clipboard_items';

export const DataService = {
  async getAllItems(): Promise<ClipboardItem[]> {
    try {
      const items = await AsyncStorage.getItem(STORAGE_KEY);
      return items ? JSON.parse(items) : [];
    } catch (error) {
      console.error('Error loading items:', error);
      return [];
    }
  },

  async saveItems(items: ClipboardItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving items:', error);
    }
  },

  async addItem(label: string, value: string): Promise<ClipboardItem[]> {
    try {
      const items = await this.getAllItems();
      const newItem: ClipboardItem = {
        id: Date.now().toString(),
        label,
        value,
        createdAt: new Date().toISOString(),
      };
      const updatedItems = [...items, newItem];
      await this.saveItems(updatedItems);
      return updatedItems;
    } catch (error) {
      console.error('Error adding item:', error);
      throw error;
    }
  },

  async updateItem(id: string, label: string, value: string): Promise<ClipboardItem[]> {
    try {
      const items = await this.getAllItems();
      const updatedItems = items.map(item =>
        item.id === id ? { ...item, label, value } : item
      );
      await this.saveItems(updatedItems);
      return updatedItems;
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  },

  async deleteItem(id: string): Promise<ClipboardItem[]> {
    try {
      const items = await this.getAllItems();
      const updatedItems = items.filter(item => item.id !== id);
      await this.saveItems(updatedItems);
      return updatedItems;
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  },
};
