import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { supabase } from "@/lib/supabase";

export default function NotesScreen() {
  const [deskripsi, setDeskripsi] = useState("");
  const [saving, setSaving] = useState(false);

  const tambahCatatan = async () => {
    const isiCatatan = deskripsi.trim();

    if (!isiCatatan) {
      Alert.alert("Catatan kosong", "Masukkan catatan terlebih dahulu.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("notes").insert({
      deskripsi: isiCatatan,
    });

    setSaving(false);

    if (error) {
      Alert.alert("Gagal menyimpan catatan", error.message);
      return;
    }

    setDeskripsi("");
    Alert.alert("Berhasil", "Catatan berhasil ditambahkan.");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Catatan</Text>

        <TextInput
          style={styles.input}
          value={deskripsi}
          onChangeText={setDeskripsi}
          placeholder="Tulis catatan..."
          multiline
          textAlignVertical="top"
          editable={!saving}
          accessibilityLabel="Isi catatan"
        />

        <Pressable
          style={[styles.button, saving && styles.disabledButton]}
          onPress={tambahCatatan}
          disabled={saving}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Tambah</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF8F5",
  },
  content: {
    padding: 20,
  },
  title: {
    color: "#312C51",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 16,
  },
  input: {
    minHeight: 140,
    backgroundColor: "#FFFFFF",
    borderColor: "#E6E2EA",
    borderRadius: 12,
    borderWidth: 1,
    color: "#312C51",
    fontSize: 16,
    padding: 14,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#312C51",
    borderRadius: 12,
    marginTop: 14,
    minHeight: 50,
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});