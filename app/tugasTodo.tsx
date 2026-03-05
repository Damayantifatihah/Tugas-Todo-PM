import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ListRenderItemInfo,
} from 'react-native';
import * as SQLite from 'expo-sqlite';

type ShoppingItem = {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
};

// Buka atau buat database
const db = SQLite.openDatabaseSync('shopping.db');

export default function App() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [name, setName] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');

  // Inisialisasi tabel & seed data awal
  useEffect(() => {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        quantity TEXT NOT NULL,
        checked INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Seed data awal jika tabel kosong
    const count = db.getFirstSync<{ total: number }>('SELECT COUNT(*) as total FROM items;');
    if (count && count.total === 0) {
      db.execSync(`
        INSERT INTO items (id, name, quantity, checked) VALUES
          ('1', 'Beras', '5 kg', 0),
          ('2', 'Minyak Goreng', '2 liter', 0),
          ('3', 'Telur', '1 papan', 1);
      `);
    }

    loadItems();
  }, []);

  const loadItems = useCallback(() => {
    const rows = db.getAllSync<{ id: string; name: string; quantity: string; checked: number }>(
      'SELECT * FROM items ORDER BY rowid ASC;'
    );
    setItems(rows.map(row => ({ ...row, checked: row.checked === 1 })));
  }, []);

  const addItem = (): void => {
    if (!name.trim()) {
      Alert.alert('Oops!', 'Nama barang tidak boleh kosong.');
      return;
    }
    if (!quantity.trim()) {
      Alert.alert('Oops!', 'Jumlah/quantity tidak boleh kosong.');
      return;
    }
    const newId = Date.now().toString();
    db.runSync(
      'INSERT INTO items (id, name, quantity, checked) VALUES (?, ?, ?, 0);',
      newId,
      name.trim(),
      quantity.trim()
    );
    setName('');
    setQuantity('');
    loadItems();
  };

  const toggleItem = (id: string): void => {
    db.runSync(
      'UPDATE items SET checked = CASE WHEN checked = 1 THEN 0 ELSE 1 END WHERE id = ?;',
      id
    );
    loadItems();
  };

  const deleteItem = (id: string): void => {
    Alert.alert('Hapus Item', 'Yakin ingin menghapus item ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          db.runSync('DELETE FROM items WHERE id = ?;', id);
          loadItems();
        },
      },
    ]);
  };

  const checkedCount: number = items.filter(i => i.checked).length;
  const totalCount: number = items.length;
  const progressPercent: number = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;

  const renderItem = ({ item }: ListRenderItemInfo<ShoppingItem>) => (
    <View
      style={{
        backgroundColor: item.checked ? '#f5fdf7' : '#fff',
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
        borderLeftWidth: 4,
        borderLeftColor: item.checked ? '#52c97a' : '#d0e8d8',
        opacity: item.checked ? 0.85 : 1,
      }}
    >
      {/* Checkbox */}
      <TouchableOpacity
        onPress={() => toggleItem(item.id)}
        activeOpacity={0.7}
        style={{
          width: 26,
          height: 26,
          borderRadius: 8,
          borderWidth: 2,
          borderColor: item.checked ? '#1a472a' : '#b0ccb8',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
          backgroundColor: item.checked ? '#1a472a' : '#fff',
        }}
      >
        {item.checked && (
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>✓</Text>
        )}
      </TouchableOpacity>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 15,
            fontWeight: '700',
            color: item.checked ? '#888' : '#1a2e1a',
            marginBottom: 4,
            textDecorationLine: item.checked ? 'line-through' : 'none',
          }}
        >
          {item.name}
        </Text>
        <View
          style={{
            alignSelf: 'flex-start',
            backgroundColor: '#eaf4ec',
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 2,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: item.checked ? '#aaa' : '#3a7a4a',
              fontWeight: '600',
              textDecorationLine: item.checked ? 'line-through' : 'none',
            }}
          >
            {item.quantity}
          </Text>
        </View>
      </View>

      {/* Tombol Hapus */}
      <TouchableOpacity
        onPress={() => deleteItem(item.id)}
        activeOpacity={0.7}
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          backgroundColor: '#fee8e8',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 8,
        }}
      >
        <Text style={{ color: '#e53935', fontSize: 13, fontWeight: '700' }}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f0f4f0' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1a472a" />

      {/* Header */}
      <View
        style={{
          backgroundColor: '#1a472a',
          paddingTop: 60,
          paddingBottom: 24,
          paddingHorizontal: 20,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 40, marginBottom: 6 }}>🛒</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 0.5 }}>
          Daftar Belanja
        </Text>
        <Text style={{ fontSize: 14, color: '#a8d5b5', marginTop: 4, marginBottom: 12 }}>
          {checkedCount} dari {totalCount} item sudah dibeli
        </Text>
        {/* Progress Bar */}
        <View
          style={{
            width: '80%',
            height: 8,
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              backgroundColor: '#52c97a',
              borderRadius: 4,
            }}
          />
        </View>
      </View>

      {/* Form Input */}
      <View
        style={{
          backgroundColor: '#fff',
          margin: 16,
          borderRadius: 16,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#1a472a', marginBottom: 12 }}>
          Tambah Item Baru
        </Text>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          {/* Input Nama */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: '#666',
                marginBottom: 4,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Nama Barang
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder=""
              placeholderTextColor="#aaa"
              returnKeyType="next"
              style={{
                backgroundColor: '#f5f7f5',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
                color: '#222',
                borderWidth: 1.5,
                borderColor: '#e0e8e0',
              }}
            />
          </View>

          {/* Input Quantity */}
          <View style={{ flex: 0.7 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: '#666',
                marginBottom: 4,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Jumlah
            </Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder=""
              placeholderTextColor="#aaa"
              returnKeyType="done"
              onSubmitEditing={addItem}
              style={{
                backgroundColor: '#f5f7f5',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
                color: '#222',
                borderWidth: 1.5,
                borderColor: '#e0e8e0',
              }}
            />
          </View>
        </View>

        {/* Tombol Tambah */}
        <TouchableOpacity
          onPress={addItem}
          activeOpacity={0.8}
          style={{
            backgroundColor: '#1a472a',
            borderRadius: 12,
            paddingVertical: 13,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 }}>
            + Tambah ke Daftar
          </Text>
        </TouchableOpacity>
      </View>

      {/* Daftar Item */}
      <FlatList<ShoppingItem>
        data={items}
        keyExtractor={(item: ShoppingItem) => item.id}
        renderItem={renderItem}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Text style={{ fontSize: 50, marginBottom: 10 }}>🧺</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#555' }}>
              Daftar belanja masih kosong
            </Text>
            <Text style={{ fontSize: 13, color: '#999', marginTop: 4 }}>
              Tambahkan item di atas!
            </Text>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}