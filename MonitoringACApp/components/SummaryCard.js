import React from "react";
import {
  View,
  Text,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import styles from "../styles/dashboardStyle";

export default function SummaryCard({

  total,
  baik,
  servis,
  rusak,

}) {

  return (

    <View style={styles.summaryContainer}>

      {/* TOTAL */}

      <View style={[styles.summaryCard, styles.summaryBlue]}>

        <View style={styles.summaryCircleBlue}>

          <MaterialCommunityIcons
            name="hvac"
            size={20}
            color="#1565C0"
          />

        </View>

        <Text style={styles.summaryNumber}>
          {total}
        </Text>

        <Text style={styles.summaryTitle}>
          Total AC
        </Text>

      </View>

      {/* BAIK */}

      <View style={[styles.summaryCard, styles.summaryGreen]}>

        <View style={styles.summaryCircleGreen}>

          <MaterialCommunityIcons
            name="check-circle"
            size={20}
            color="#16A34A"
          />

        </View>

        <Text style={styles.summaryNumber}>
          {baik}
        </Text>

        <Text style={styles.summaryTitle}>
          Beroperasi
        </Text>

      </View>

      {/* SERVICE */}

      <View style={[styles.summaryCard, styles.summaryOrange]}>

        <View style={styles.summaryCircleOrange}>

          <MaterialCommunityIcons
            name="tools"
            size={20}
            color="#F59E0B"
          />

        </View>

        <Text style={styles.summaryNumber}>
          {servis}
        </Text>

        <Text style={styles.summaryTitle}>
          Service
        </Text>

      </View>

      {/* RUSAK */}

      <View style={[styles.summaryCard, styles.summaryRed]}>

        <View style={styles.summaryCircleRed}>

          <MaterialCommunityIcons
            name="alert-circle"
            size={20}
            color="#DC2626"
          />

        </View>

        <Text style={styles.summaryNumber}>
          {rusak}
        </Text>

        <Text style={styles.summaryTitle}>
          Rusak
        </Text>

      </View>

    </View>

  );

}