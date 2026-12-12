import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import styles from "../styles/dashboardStyle";

export default function SearchACCard({ onSearch }) {

  const [gedung, setGedung] = useState("");
  const [lantai, setLantai] = useState("");
  const [ruangan, setRuangan] = useState("");

  const handleSearch = () => {

    if (onSearch) {
      onSearch({
        gedung,
        lantai,
        ruangan,
      });
    }

  };

  return (

    <View style={styles.searchCard}>

      <Text style={styles.sectionTitle}>
        CEK KONDISI AC
      </Text>

      <Text style={styles.label}>
        Nama Gedung
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Contoh : Gedung A"
        value={gedung}
        onChangeText={setGedung}
      />

      <Text style={styles.label}>
        Lantai
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Contoh : 2"
        keyboardType="numeric"
        value={lantai}
        onChangeText={setLantai}
      />

      <Text style={styles.label}>
        Nomor Ruangan
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Contoh : 203"
        value={ruangan}
        onChangeText={setRuangan}
      />

      <TouchableOpacity
        style={styles.searchButton}
        onPress={handleSearch}
      >

        <Text style={styles.searchButtonText}>
          CEK STATUS AC
        </Text>

      </TouchableOpacity>

    </View>

  );

}