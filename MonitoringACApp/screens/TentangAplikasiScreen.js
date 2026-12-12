import React from "react";

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Image,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import styles from "../styles/tentangAplikasiStyle";

export default function TentangAplikasiScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>

      {/* ==================================================
          HEADER
      ================================================== */}

      <View style={styles.header}>

        {/* TOMBOL KEMBALI */}

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color="#163B36"
          />
        </TouchableOpacity>


        {/* JUDUL HEADER */}

        <View style={styles.headerTextContainer}>

          <Text style={styles.headerTitle}>
            Tentang Aplikasi
          </Text>

          <Text style={styles.headerSubtitle}>
            Monitoring AC UNIMUS
          </Text>

        </View>

      </View>


      {/* ==================================================
          CONTENT
      ================================================== */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >


        {/* ==================================================
            HERO / INTRO
        ================================================== */}

        <View style={styles.heroCard}>

          {/* DEKORASI */}

          <View style={styles.heroCircleOne} />
          <View style={styles.heroCircleTwo} />


          {/* ==================================================
              LOGO UNIMUS
          ================================================== */}

          <View style={styles.heroLogoContainer}>

            <Image
              source={require("../assets/logo_unimus.png")}
              style={styles.heroLogo}
              resizeMode="contain"
            />

          </View>


          {/* JUDUL */}

          <Text style={styles.heroTitle}>
            MONITORING AC UNIMUS
          </Text>


          <Text style={styles.heroSubtitle}>
            Sistem Monitoring & Pengelolaan Unit AC
          </Text>


          <Text style={styles.heroUniversity}>
            Universitas Muhammadiyah Semarang
          </Text>


          {/* GARIS AKSEN */}

          <View style={styles.heroAccent} />

        </View>


        {/* ==================================================
            DESKRIPSI APLIKASI
        ================================================== */}

        <View style={styles.sectionCard}>

          <View style={styles.sectionHeader}>

            <View
              style={[
                styles.sectionIcon,
                styles.iconGreen,
              ]}
            >

              <MaterialCommunityIcons
                name="information-outline"
                size={22}
                color="#008F7A"
              />

            </View>


            <Text style={styles.sectionTitle}>
              Tentang Aplikasi
            </Text>

          </View>


          <Text style={styles.sectionDescription}>
            Monitoring AC UNIMUS adalah aplikasi yang
            digunakan untuk membantu pengelolaan dan
            pemantauan unit AC di lingkungan Universitas
            Muhammadiyah Semarang.
          </Text>


          <Text style={styles.sectionDescription}>
            Aplikasi ini membantu pengelola dalam melihat
            data unit AC, mengetahui kondisi setiap unit,
            serta memantau AC yang sedang beroperasi,
            membutuhkan service, atau mengalami kerusakan.
          </Text>


          <Text style={styles.sectionDescriptionLast}>
            Dengan adanya aplikasi ini, proses monitoring
            kondisi AC dapat dilakukan dengan lebih
            terstruktur dan mudah.
          </Text>

        </View>


        {/* ==================================================
            TUJUAN APLIKASI
        ================================================== */}

        <View style={styles.sectionCard}>

          <View style={styles.sectionHeader}>

            <View
              style={[
                styles.sectionIcon,
                styles.iconBlue,
              ]}
            >

              <MaterialCommunityIcons
                name="target"
                size={22}
                color="#2878B5"
              />

            </View>


            <Text style={styles.sectionTitle}>
              Tujuan Aplikasi
            </Text>

          </View>


          {/* TUJUAN 1 */}

          <View style={styles.objectiveItem}>

            <View style={styles.checkCircle}>

              <MaterialCommunityIcons
                name="check"
                size={14}
                color="#FFFFFF"
              />

            </View>


            <Text style={styles.objectiveText}>
              Memudahkan proses monitoring kondisi unit AC.
            </Text>

          </View>


          {/* TUJUAN 2 */}

          <View style={styles.objectiveItem}>

            <View style={styles.checkCircle}>

              <MaterialCommunityIcons
                name="check"
                size={14}
                color="#FFFFFF"
              />

            </View>


            <Text style={styles.objectiveText}>
              Mengetahui status setiap unit AC secara lebih
              terstruktur.
            </Text>

          </View>


          {/* TUJUAN 3 */}

          <View style={styles.objectiveItem}>

            <View style={styles.checkCircle}>

              <MaterialCommunityIcons
                name="check"
                size={14}
                color="#FFFFFF"
              />

            </View>


            <Text style={styles.objectiveText}>
              Membantu pengelolaan data unit AC secara
              digital.
            </Text>

          </View>


          {/* TUJUAN 4 */}

          <View style={styles.objectiveItem}>

            <View style={styles.checkCircle}>

              <MaterialCommunityIcons
                name="check"
                size={14}
                color="#FFFFFF"
              />

            </View>


            <Text style={styles.objectiveText}>
              Mempermudah pemantauan AC yang membutuhkan
              service atau mengalami kerusakan.
            </Text>

          </View>


          {/* TUJUAN 5 */}

          <View style={styles.objectiveItemLast}>

            <View style={styles.checkCircle}>

              <MaterialCommunityIcons
                name="check"
                size={14}
                color="#FFFFFF"
              />

            </View>


            <Text style={styles.objectiveText}>
              Mendukung proses pengelolaan aset AC yang
              lebih efektif dan terintegrasi.
            </Text>

          </View>

        </View>


        {/* ==================================================
            INFORMASI SISTEM
        ================================================== */}

        <View style={styles.sectionCard}>

          <View style={styles.sectionHeader}>

            <View
              style={[
                styles.sectionIcon,
                styles.iconPurple,
              ]}
            >

              <MaterialCommunityIcons
                name="shield-check-outline"
                size={22}
                color="#7657B8"
              />

            </View>


            <Text style={styles.sectionTitle}>
              Informasi Sistem
            </Text>

          </View>


          <Text style={styles.systemDescription}>
            Sistem ini dirancang untuk mendukung proses
            monitoring dan pengelolaan unit AC secara
            digital sehingga informasi dapat disajikan
            dengan lebih terstruktur.
          </Text>


          {/* INFO ROW */}

          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Nama Aplikasi
            </Text>


            <Text style={styles.infoValue}>
              Monitoring AC UNIMUS
            </Text>

          </View>


          <View style={styles.infoDivider} />


          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Institusi
            </Text>


            <Text
              style={styles.infoValue}
              numberOfLines={2}
            >
              Universitas Muhammadiyah Semarang
            </Text>

          </View>


          <View style={styles.infoDivider} />


          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Versi
            </Text>


            <Text style={styles.infoValue}>
              1.0.0
            </Text>

          </View>

        </View>


        {/* ==================================================
            FOOTER
        ================================================== */}

        <View style={styles.footerContainer}>


          <Text style={styles.footerTitle}>
            Monitoring AC UNIMUS
          </Text>


          <Text style={styles.footerText}>
            Universitas Muhammadiyah Semarang
          </Text>


          <Text style={styles.footerVersion}>
            Version 1.0.0
          </Text>

        </View>


      </ScrollView>

    </SafeAreaView>
  );
}