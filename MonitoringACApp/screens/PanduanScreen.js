import React from "react";

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import styles from "../styles/panduanStyle";

export default function PanduanScreen({ navigation }) {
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
            size={22}
            color="#163B36"
          />
        </TouchableOpacity>


        {/* JUDUL */}

        <View style={styles.headerTextContainer}>

          <Text style={styles.headerTitle}>
            Panduan
          </Text>

          <Text style={styles.headerSubtitle}>
            Panduan penggunaan sistem monitoring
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

          {/* AKSEN DEKORASI */}

          <View style={styles.heroAccentTop} />

          <View style={styles.heroContent}>

            {/* ICON */}

            <View style={styles.heroIconContainer}>

              <MaterialCommunityIcons
                name="book-open-page-variant-outline"
                size={32}
                color="#008F7A"
              />

            </View>


            {/* TEXT */}

            <View style={styles.heroTextContainer}>

              <Text style={styles.heroTitle}>
                Panduan Penggunaan
              </Text>

              <Text style={styles.heroSubtitle}>
                Monitoring AC UNIMUS
              </Text>

              <Text style={styles.heroDescription}>
                Panduan singkat untuk membantu pengguna
                memahami fungsi dan penggunaan setiap
                menu pada sistem Monitoring AC UNIMUS.
              </Text>

            </View>

          </View>


          {/* INFORMASI */}

          <View style={styles.heroBottom}>

            <MaterialCommunityIcons
              name="information-outline"
              size={16}
              color="#52706A"
            />

            <Text style={styles.heroBottomText}>
              Gunakan panduan berikut untuk memahami
              fungsi setiap menu aplikasi.
            </Text>

          </View>

        </View>


        {/* ==================================================
            JUDUL BAGIAN
        ================================================== */}

        <View style={styles.sectionHeading}>

          <Text style={styles.sectionHeadingTitle}>
            MENU APLIKASI
          </Text>

          <Text style={styles.sectionHeadingSubtitle}>
            Fungsi dan penggunaan setiap menu
          </Text>

        </View>


        {/* ==================================================
            01 DASHBOARD
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              01
            </Text>

          </View>


          <View style={styles.guideIconGreen}>

            <MaterialCommunityIcons
              name="view-dashboard-outline"
              size={23}
              color="#008F7A"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Dashboard
            </Text>

            <Text style={styles.guideDescription}>
              Dashboard merupakan halaman utama aplikasi
              yang menampilkan ringkasan kondisi unit AC
              secara keseluruhan.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#008F7A"
              />

              <Text style={styles.guideInfoText}>
                Digunakan untuk melihat kondisi AC secara cepat.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            02 DATA AC
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              02
            </Text>

          </View>


          <View style={styles.guideIconBlue}>

            <MaterialCommunityIcons
              name="hvac"
              size={23}
              color="#2878B5"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Data AC
            </Text>

            <Text style={styles.guideDescription}>
              Menu Data AC digunakan untuk melihat daftar
              seluruh unit AC yang telah terdaftar di dalam
              sistem.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#2878B5"
              />

              <Text style={styles.guideInfoText}>
                Menampilkan kode, lokasi, merk, daya, dan status AC.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            03 KELOLA DATA AC
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              03
            </Text>

          </View>


          <View style={styles.guideIconPurple}>

            <MaterialCommunityIcons
              name="database-edit-outline"
              size={23}
              color="#7657B8"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Kelola Data AC
            </Text>

            <Text style={styles.guideDescription}>
              Menu ini digunakan untuk melakukan pengelolaan
              data unit AC yang terdapat pada sistem.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#7657B8"
              />

              <Text style={styles.guideInfoText}>
                Dapat digunakan untuk menambah, mengubah,
                dan mengelola data AC.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            04 SERVICE AC
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              04
            </Text>

          </View>


          <View style={styles.guideIconOrange}>

            <MaterialCommunityIcons
              name="wrench-outline"
              size={23}
              color="#C58A12"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Service AC
            </Text>

            <Text style={styles.guideDescription}>
              Menu Service AC digunakan untuk memantau
              unit yang membutuhkan tindakan perawatan
              atau mengalami kerusakan.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#C58A12"
              />

              <Text style={styles.guideInfoText}>
                Memantau unit dengan status Service atau Rusak.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            05 PROFILE
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              05
            </Text>

          </View>


          <View style={styles.guideIconGreen}>

            <MaterialCommunityIcons
              name="account-outline"
              size={23}
              color="#008F7A"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Profile
            </Text>

            <Text style={styles.guideDescription}>
              Menu Profile berisi informasi akun pengguna
              serta beberapa informasi pendukung aplikasi.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#008F7A"
              />

              <Text style={styles.guideInfoText}>
                Berisi informasi akun, tentang aplikasi,
                panduan, dan kontak admin.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            06 LOGOUT
        ================================================== */}

        <View style={styles.guideCard}>

          <View style={styles.numberContainer}>

            <Text style={styles.numberText}>
              06
            </Text>

          </View>


          <View style={styles.guideIconRed}>

            <MaterialCommunityIcons
              name="logout"
              size={23}
              color="#C94F4F"
            />

          </View>


          <View style={styles.guideContent}>

            <Text style={styles.guideTitle}>
              Logout
            </Text>

            <Text style={styles.guideDescription}>
              Menu Logout digunakan untuk mengakhiri sesi
              pengguna dan keluar dari aplikasi.
            </Text>

            <View style={styles.guideInfoRow}>

              <MaterialCommunityIcons
                name="check-circle-outline"
                size={15}
                color="#C94F4F"
              />

              <Text style={styles.guideInfoText}>
                Setelah logout, pengguna akan kembali
                ke halaman Login.
              </Text>

            </View>

          </View>

        </View>


        {/* ==================================================
            TIPS
        ================================================== */}

        <View style={styles.tipCard}>

          <View style={styles.tipIcon}>

            <MaterialCommunityIcons
              name="lightbulb-outline"
              size={24}
              color="#008F7A"
            />

          </View>


          <View style={styles.tipContent}>

            <Text style={styles.tipTitle}>
              Informasi
            </Text>

            <Text style={styles.tipDescription}>
              Pastikan data unit AC yang dimasukkan ke dalam
              sistem sesuai dengan kondisi dan informasi
              sebenarnya agar proses monitoring dapat
              berjalan dengan baik.
            </Text>

          </View>

        </View>


        {/* ==================================================
            FOOTER
        ================================================== */}

        <View style={styles.footerContainer}>

          <View style={styles.footerLine} />

          <Text style={styles.footerTitle}>
            Monitoring AC UNIMUS
          </Text>

          <Text style={styles.footerInstitution}>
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