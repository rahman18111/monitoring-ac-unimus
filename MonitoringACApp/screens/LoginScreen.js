import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { SERVER_IP } from "../services/api";
import styles from "../styles/loginStyle";

// ==================================================
// LOGIN SCREEN (BLUE GLASSMORPHISM DENGAN PILIHAN MASUK)
// ==================================================

const SAVED_PROFILES_KEY = "@saved_login_profiles";

export default function LoginScreen({ navigation }) {
  // Pilihan peran sebelum memasukkan username & password
  const [selectedRole, setSelectedRole] = useState("admin"); // 'admin' | 'teknisi' | 'pelapor'
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedProfiles, setSavedProfiles] = useState({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(SAVED_PROFILES_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setSavedProfiles(parsed);
          const def = parsed?.admin?.last;
          if (def?.login && def?.password) {
            setLoginValue(def.login);
            setPassword(def.password);
          }
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectRole = (nextRole) => {
    setSelectedRole(nextRole);
    const saved = savedProfiles?.[nextRole]?.last;
    if (saved?.login && saved?.password) {
      setLoginValue(saved.login);
      setPassword(saved.password);
    } else {
      setLoginValue("");
      setPassword("");
    }
  };

  const handleLoginTextChange = (text) => {
    setLoginValue(text);
    const trimmed = text.trim().toLowerCase();
    const list = savedProfiles?.[selectedRole]?.accounts || [];
    const matched = list.find((item) => String(item.login || "").toLowerCase() === trimmed);
    if (matched?.password) {
      setPassword(matched.password);
    }
  };

  // Keterangan & placeholder dinamis berdasarkan pilihan masuk
  const getRoleMeta = () => {
    switch (selectedRole) {
      case "teknisi":
        return {
          title: "Teknisi",
          hint: "Masuk sebagai Petugas / Teknisi AC",
          placeholder: "Username / ID Teknisi",
          icon: "tools",
          targetRole: "petugas",
        };
      case "pelapor":
        return {
          title: "Pelapor",
          hint: "Masuk sebagai Pelapor / Mahasiswa",
          placeholder: "NIM / Username Pelapor",
          icon: "account-school-outline",
          targetRole: "mahasiswa",
        };
      default:
        return {
          title: "Admin",
          hint: "Masuk sebagai Administrator Sistem",
          placeholder: "Username Admin",
          icon: "shield-account-outline",
          targetRole: "administrator",
        };
    }
  };

  const roleMeta = getRoleMeta();

  // ==================================================
  // VALIDASI & PROSES LOGIN
  // ==================================================

  const handleLogin = async () => {
    const login = loginValue.trim();
    const pass = password;

    if (login === "") {
      Alert.alert("Peringatan", `${roleMeta.placeholder} harus diisi!`);
      return;
    }

    if (pass.trim() === "") {
      Alert.alert("Peringatan", "Password harus diisi!");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "login.php",
        {
          login: login,
          username: login,
          nim: login,
          password: pass,
          selected_role: selectedRole,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.success) {
        const user = response.data.user;

        if (!user) {
          Alert.alert("Login Gagal", "Data pengguna tidak diterima dari server.");
          return;
        }

        const uRole = String(user?.role || "").trim().toLowerCase();
        const roleNormalizeMap = {
          admin: "administrator",
          administrator: "administrator",
          teknisi: "petugas",
          petugas: "petugas",
          pelapor: "mahasiswa",
          mahasiswa: "mahasiswa",
        };
        const roleLabelMap = {
          administrator: "Administrator",
          petugas: "Teknisi AC",
          mahasiswa: "Pelapor (Mahasiswa)",
        };

        const actualRole = roleNormalizeMap[uRole] || uRole;
        const expectedRole = roleNormalizeMap[selectedRole] || selectedRole;
        const roleText = roleLabelMap[actualRole] || "Pengguna";
        const expectedText = roleLabelMap[expectedRole] || roleMeta.title;

        // Tolak akses jika akun tidak sesuai dengan tab akses yang dipilih
        if (actualRole !== expectedRole) {
          Alert.alert(
            "Akses Ditolak",
            `Akun ini terdaftar sebagai ${roleText}, bukan ${expectedText}. Silakan pilih akses masuk yang sesuai.`
          );
          return;
        }

        // Simpan sesi user & kredensial terakhir per role agar tidak perlu input ulang password
        AsyncStorage.setItem("@current_user", JSON.stringify(user)).catch(() => {});
        try {
          const prevRoleBucket = savedProfiles?.[selectedRole] || { accounts: [] };
          const prevAccounts = Array.isArray(prevRoleBucket.accounts) ? prevRoleBucket.accounts : [];
          const entry = {
            login,
            password: pass,
            nama: user?.nama || login,
          };
          const filtered = prevAccounts.filter(
            (item) => String(item.login || "").toLowerCase() !== login.toLowerCase()
          );
          const nextProfiles = {
            ...savedProfiles,
            [selectedRole]: {
              last: entry,
              accounts: [entry, ...filtered].slice(0, 6),
            },
          };
          setSavedProfiles(nextProfiles);
          AsyncStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(nextProfiles)).catch(() => {});
        } catch {
          // ignore storage cache error
        }

        navigation.replace("Main", { user });
      } else {
        Alert.alert(
          "Login Gagal",
          response?.data?.message || "Username atau password salah."
        );
      }
    } catch (error) {
      if (error?.response?.data?.message) {
        const title = error.response.status === 403 ? "Akses Ditolak" : "Login Gagal";
        Alert.alert(title, error.response.data.message);
      } else {
        const errorMessage = error?.message
          ? `${error.message}\n(Server: http://${SERVER_IP}/MonitoringAC/api/)`
          : "Tidak dapat terhubung ke server database.";
        Alert.alert("Koneksi Server", errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // SCREEN RENDER (REKTORAT + BLUE GLASSMORPHISM CARD)
  // ==================================================

  return (
    <ImageBackground
      source={require("../assets/rektorat.jpg")}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform?.OS === "ios" ? "padding" : undefined}
          style={{ width: "100%", alignItems: "center" }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 20,
              width: "100%",
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* BLUE GLASSMORPHISM PANEL (BLUR & TRANSPARANSI BIRU) */}
            <BlurView
              intensity={Platform?.OS === "ios" ? 75 : 85}
              tint="dark"
              style={styles.cardBlur}
            >
              <View style={styles.cardContent}>
                {/* LOGO UNIMUS */}
                <View style={styles.logoBox}>
                  <Image
                    source={require("../assets/logo_unimus.png")}
                    style={styles.logoImage}
                  />
                  <Text style={styles.logo}>LOGIN MONITORING AC</Text>
                  <Text style={styles.institution}>
                    UNIVERSITAS MUHAMMADIYAH SEMARANG
                  </Text>
                </View>

                {/* ==================================================
                    PILIHAN MASUK: TEKNISI, ADMIN, PELAPOR
                ================================================== */}
                <View style={styles.roleContainer}>
                  <Text style={styles.roleLabel}>PILIH AKSES MASUK</Text>
                  <View style={styles.roleTabsWrapper}>
                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "teknisi" && styles.roleTabActive,
                      ]}
                      onPress={() => handleSelectRole("teknisi")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "teknisi" && styles.roleTabTextActive,
                        ]}
                      >
                        Teknisi
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "admin" && styles.roleTabActive,
                      ]}
                      onPress={() => handleSelectRole("admin")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "admin" && styles.roleTabTextActive,
                        ]}
                      >
                        Admin
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "pelapor" && styles.roleTabActive,
                      ]}
                      onPress={() => handleSelectRole("pelapor")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "pelapor" && styles.roleTabTextActive,
                        ]}
                      >
                        Pelapor
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* AKUN TERSIMPAN PER ROLE (AUTO-ISI TANPA KETIK PASSWORD ULANG) */}
                {Array.isArray(savedProfiles?.[selectedRole]?.accounts) &&
                  savedProfiles[selectedRole].accounts.length > 0 && (
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: 6,
                        marginBottom: 10,
                        justifyContent: "center",
                      }}
                    >
                      {savedProfiles[selectedRole].accounts.map((acc) => {
                        const isSelected =
                          loginValue.trim().toLowerCase() ===
                          String(acc.login || "").toLowerCase();
                        return (
                          <TouchableOpacity
                            key={acc.login}
                            activeOpacity={0.8}
                            onPress={() => {
                              setLoginValue(acc.login);
                              setPassword(acc.password);
                            }}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 5,
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 999,
                              backgroundColor: isSelected
                                ? "rgba(14, 165, 233, 0.28)"
                                : "rgba(255, 255, 255, 0.1)",
                              borderWidth: 1,
                              borderColor: isSelected
                                ? "#38BDF8"
                                : "rgba(255, 255, 255, 0.2)",
                            }}
                          >
                            <MaterialCommunityIcons
                              name="account-check-outline"
                              size={13}
                              color={isSelected ? "#E0F2FE" : "#CBD5E1"}
                            />
                            <Text
                              style={{
                                fontSize: 11.5,
                                fontWeight: "600",
                                color: isSelected ? "#FFFFFF" : "#E2E8F0",
                              }}
                            >
                              {acc.nama || acc.login}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                {/* USERNAME INPUT */}
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons
                    name={
                      selectedRole === "teknisi"
                        ? "tools"
                        : selectedRole === "pelapor"
                        ? "school-outline"
                        : "account-outline"
                    }
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder={roleMeta.placeholder}
                    placeholderTextColor="#94A3B8"
                    value={loginValue}
                    onChangeText={handleLoginTextChange}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                {/* PASSWORD INPUT */}
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <MaterialCommunityIcons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>

                {/* LOGIN BUTTON */}
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.buttonText}>
                    {loading ? "MEMPROSES..." : "LOGIN"}
                  </Text>
                </TouchableOpacity>

                {/* FOOTER */}
                <Text style={styles.footer}>
                  Monitoring AC{"\n"}Universitas Muhammadiyah Semarang
                </Text>
              </View>
            </BlurView>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}
