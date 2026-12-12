import React from "react";

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import styles from "../styles/hubungiAdminStyle";

export default function HubungiAdminScreen({ navigation }) {
  // ==================================================
  // DATA KONTAK ADMIN
  // ==================================================

  const emailAdmin = "aangabdurrahman128@gmail.com";

  const nomorWhatsApp = "6285291979314";

  const usernameInstagram = "aarrhmnn";

  // ==================================================
  // BUKA LINK
  // ==================================================

  const bukaLink = async (url, namaLayanan) => {
    try {
      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Tidak dapat membuka",
          `Aplikasi atau layanan ${namaLayanan} tidak tersedia pada perangkat ini.`
        );
      }
    } catch (error) {
      Alert.alert(
        "Terjadi Kesalahan",
        `Tidak dapat membuka ${namaLayanan}. Silakan coba kembali.`
      );
    }
  };

  // ==================================================
  // WHATSAPP
  // ==================================================

  const handleWhatsApp = () => {
    const url = `https://wa.me/${nomorWhatsApp}`;

    bukaLink(url, "WhatsApp");
  };

  // ==================================================
  // INSTAGRAM
  // ==================================================

  const handleInstagram = () => {
    const url = `https://instagram.com/${usernameInstagram}`;

    bukaLink(url, "Instagram");
  };

  // ==================================================
  // EMAIL
  // ==================================================

  const handleEmail = () => {
    const subject = encodeURIComponent(
      "Bantuan Aplikasi Monitoring AC UNIMUS"
    );

    const body = encodeURIComponent(
      "Halo Admin Monitoring AC UNIMUS,\n\nSaya ingin meminta bantuan terkait aplikasi.\n\nTerima kasih."
    );

    const url = `mailto:${emailAdmin}?subject=${subject}&body=${body}`;

    bukaLink(url, "Email");
  };

  // ==================================================
  // MAIN VIEW
  // ==================================================

  return (
    <SafeAreaView style={styles.container}>

      {/* ==================================================
          HEADER
      ================================================== */}

      <View style={styles.header}>

        {/* TOMBOL KEMBALI */}

        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={23}
            color="#163B36"
          />
        </TouchableOpacity>


        {/* HEADER TEXT */}

        <View style={styles.headerTextContainer}>

          <Text style={styles.headerTitle}>
            Hubungi Admin
          </Text>

          <Text style={styles.headerSubtitle}>
            Bantuan dan kontak admin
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
            HERO
        ================================================== */}

        <View style={styles.heroCard}>

          {/* DECORATION */}

          <View style={styles.heroCircleOne} />

          <View style={styles.heroCircleTwo} />


          {/* ICON */}

          <View style={styles.heroIconContainer}>

            <MaterialCommunityIcons
              name="headset"
              size={34}
              color="#008F7A"
            />

          </View>


          {/* TITLE */}

          <Text style={styles.heroTitle}>
            Butuh Bantuan?
          </Text>


          {/* DESCRIPTION */}

          <Text style={styles.heroDescription}>
            Jika mengalami kendala atau membutuhkan
            informasi terkait aplikasi Monitoring AC UNIMUS,
            silakan hubungi admin melalui salah satu kontak
            yang tersedia.
          </Text>

        </View>


        {/* ==================================================
            JUDUL KONTAK
        ================================================== */}

        <View style={styles.contactHeader}>

          <Text style={styles.contactTitle}>
            Kontak Admin
          </Text>

          <Text style={styles.contactSubtitle}>
            Pilih metode komunikasi yang ingin digunakan
          </Text>

        </View>


        {/* ==================================================
            WHATSAPP
        ================================================== */}

        <TouchableOpacity
          style={styles.contactCard}
          activeOpacity={0.75}
          onPress={handleWhatsApp}
        >

          <View style={styles.contactIconWhatsapp}>

            <MaterialCommunityIcons
              name="whatsapp"
              size={25}
              color="#16A34A"
            />

          </View>


          <View style={styles.contactContent}>

            <Text style={styles.contactLabel}>
              WhatsApp
            </Text>

            <Text style={styles.contactValue}>
              0852-9197-9314
            </Text>

            <Text style={styles.contactAction}>
              Hubungi melalui WhatsApp
            </Text>

          </View>


          <View style={styles.arrowContainer}>

            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color="#7B918C"
            />

          </View>

        </TouchableOpacity>


        {/* ==================================================
            EMAIL
        ================================================== */}

        <TouchableOpacity
          style={styles.contactCard}
          activeOpacity={0.75}
          onPress={handleEmail}
        >

          <View style={styles.contactIconEmail}>

            <MaterialCommunityIcons
              name="email-outline"
              size={25}
              color="#2878B5"
            />

          </View>


          <View style={styles.contactContent}>

            <Text style={styles.contactLabel}>
              Email
            </Text>

            <Text
              style={styles.contactValue}
              numberOfLines={2}
            >
              {emailAdmin}
            </Text>

            <Text style={styles.contactAction}>
              Kirim pesan melalui email
            </Text>

          </View>


          <View style={styles.arrowContainer}>

            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color="#7B918C"
            />

          </View>

        </TouchableOpacity>


        {/* ==================================================
            INSTAGRAM
        ================================================== */}

        <TouchableOpacity
          style={styles.contactCard}
          activeOpacity={0.75}
          onPress={handleInstagram}
        >

          <View style={styles.contactIconInstagram}>

            <MaterialCommunityIcons
              name="instagram"
              size={25}
              color="#A855F7"
            />

          </View>


          <View style={styles.contactContent}>

            <Text style={styles.contactLabel}>
              Instagram
            </Text>

            <Text style={styles.contactValue}>
              @{usernameInstagram}
            </Text>

            <Text style={styles.contactAction}>
              Kunjungi profil Instagram
            </Text>

          </View>


          <View style={styles.arrowContainer}>

            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color="#7B918C"
            />

          </View>

        </TouchableOpacity>


        {/* ==================================================
            INFORMATION
        ================================================== */}

        <View style={styles.infoCard}>

          <View style={styles.infoIcon}>

            <MaterialCommunityIcons
              name="information-outline"
              size={20}
              color="#008F7A"
            />

          </View>


          <View style={styles.infoContent}>

            <Text style={styles.infoTitle}>
              Informasi
            </Text>

            <Text style={styles.infoDescription}>
              Untuk permasalahan yang berkaitan dengan
              sistem atau data unit AC, sertakan informasi
              yang jelas agar admin dapat membantu dengan
              lebih cepat.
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