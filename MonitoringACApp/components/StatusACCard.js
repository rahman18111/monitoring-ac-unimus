import React from "react";
import {
  View,
  Text,
} from "react-native";

import styles from "../styles/dashboardStyle";

export default function StatusACCard({ data }) {

  if (!data) {

    return (

      <View style={styles.statusCard}>

        <Text style={styles.sectionTitle}>
          STATUS AC
        </Text>

        <Text style={styles.emptyText}>
          Silakan pilih gedung, lantai dan ruangan
          kemudian tekan tombol
          CEK STATUS AC.
        </Text>

      </View>

    );

  }

  return (

    <View style={styles.statusCard}>

      <Text style={styles.sectionTitle}>
        DETAIL AC
      </Text>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Kode AC</Text>
        <Text style={styles.detailValue}>{data.kode}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Gedung</Text>
        <Text style={styles.detailValue}>{data.gedung}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Lantai</Text>
        <Text style={styles.detailValue}>{data.lantai}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Ruangan</Text>
        <Text style={styles.detailValue}>{data.ruangan}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Merk AC</Text>
        <Text style={styles.detailValue}>{data.merk}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Kapasitas</Text>
        <Text style={styles.detailValue}>{data.pk}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Status</Text>

        <Text
          style={[
            styles.detailValue,

            data.status === "BAIK"
              ? styles.statusBaik
              : data.status === "SERVIS"
              ? styles.statusServis
              : styles.statusRusak,
          ]}
        >
          {data.status}
        </Text>

      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>
          Service Terakhir
        </Text>

        <Text style={styles.detailValue}>
          {data.service}
        </Text>

      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>
          Catatan Teknisi
        </Text>

        <Text style={styles.detailValue}>
          {data.catatan}
        </Text>

      </View>

    </View>

  );

}