import React, { useCallback, useMemo, forwardRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import Clipboard from '@react-native-clipboard/clipboard';
import { ClipboardItem } from '../services/DataService';

interface DataBottomSheetProps {
  items: ClipboardItem[];
  onClose: () => void;
}

export const DataBottomSheet = forwardRef<BottomSheet, DataBottomSheetProps>(
  ({ items, onClose }, ref) => {
    const snapPoints = useMemo(() => ['50%', '75%'], []);

    const handleItemPress = useCallback((item: ClipboardItem) => {
      Clipboard.setString(item.value);
      Alert.alert(
        'Copied!',
        `"${item.label}" has been copied to clipboard.`,
        [
          {
            text: 'OK',
            onPress: () => {
              if (ref && typeof ref !== 'function' && ref.current) {
                ref.current.close();
              }
            },
          },
        ]
      );
    }, [ref]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      ),
      []
    );

    const renderItem = useCallback(
      ({ item }: { item: ClipboardItem }) => (
        <TouchableOpacity
          style={styles.itemContainer}
          onPress={() => handleItemPress(item)}
          activeOpacity={0.7}>
          <View style={styles.itemContent}>
            <Text style={styles.itemLabel}>{item.label}</Text>
            <Text style={styles.itemValue} numberOfLines={1}>
              {item.value}
            </Text>
          </View>
        </TouchableOpacity>
      ),
      [handleItemPress]
    );

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        onClose={onClose}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Data to Copy</Text>
            <Text style={styles.subtitle}>Tap an item to copy to clipboard</Text>
          </View>
          
          {items.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No data items saved yet</Text>
              <Text style={styles.emptySubtext}>
                Add items in the main app screen
              </Text>
            </View>
          ) : (
            <FlatList
              data={items}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </BottomSheet>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    padding: 16,
  },
  itemContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  itemContent: {
    gap: 4,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
});
