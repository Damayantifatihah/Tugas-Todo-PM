import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text, TextInput, View } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LocalStorage() {
  const [name, setName] = useState("");
  const [kelas, setKelas] = useState("");
  const [umur, setUmur] = useState("");
  const [jurusan, setJurusan] = useState("");

  async function saveData() {
    try {
      await AsyncStorage.setItem("name", name);
      await AsyncStorage.setItem("kelas", kelas);
      await AsyncStorage.setItem("umur", umur);
      await AsyncStorage.setItem("jurusan", jurusan);
    } catch (error) {
      console.log(error);
    }
  }

  async function deleteData() {
    try {
      await AsyncStorage.removeItem("name");
      await AsyncStorage.removeItem("kelas");
      await AsyncStorage.removeItem("umur");
      await AsyncStorage.removeItem("jurusan");

      setName("");
      setKelas("");
      setUmur("");
      setJurusan("");
    } catch (error) {
      console.log(error);
    }
  }

  async function getData() {
    try {
      const storedName = await AsyncStorage.getItem("name");
      const storedKelas = await AsyncStorage.getItem("kelas");
      const storedUmur = await AsyncStorage.getItem("umur");
      const storedJurusan = await AsyncStorage.getItem("jurusan");

      if (storedName) setName(storedName);
      if (storedKelas) setKelas(storedKelas);
      if (storedUmur) setUmur(storedUmur);
      if (storedJurusan) setJurusan(storedJurusan);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white", padding: 16 }}>
      <Text>Nama : {name}</Text>
      <Text>Kelas : {kelas}</Text>
      <Text>Umur : {umur}</Text>
      <Text>Jurusan : {jurusan}</Text>

      <View style={{ marginTop: 16 }}>
        <TextInput
          placeholder="Masukkan Nama"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          placeholder="Masukkan Kelas"
          value={kelas}
          onChangeText={setKelas}
        />

        <TextInput
          placeholder="Masukkan Umur"
          value={umur}
          onChangeText={setUmur}
          keyboardType="numeric"
        />

        <TextInput
          placeholder="Masukkan Jurusan"
          value={jurusan}
          onChangeText={setJurusan}
        />

        <Button title="Simpan Data" onPress={saveData} />
        <View style={{ height: 8 }} />
        <Button title="Hapus Data" onPress={deleteData} />
        <View style={{ height: 8 }} />
        <Button title="Ambil Data" onPress={getData} />
      </View>
    </SafeAreaView>
  );
}
