import "react-native-gesture-handler";

import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import { ThemeProvider } from "./context/ThemeContext";

// ==================================================
// IMPORT SCREEN
// ==================================================

import LoginScreen from "./screens/LoginScreen";

import DashboardScreen from "./screens/DashboardScreen";

import ProfileScreen from "./screens/ProfileScreen";

import MainScreen from "./screens/MainScreen";

import PanduanScreen from "./screens/PanduanScreen";

import TentangAplikasiScreen from "./screens/TentangAplikasiScreen";

import HubungiAdminScreen from "./screens/HubungiAdminScreen";


// ==================================================
// STACK NAVIGATOR
// ==================================================

const Stack = createNativeStackNavigator();


// ==================================================
// APP
// ==================================================

export default function App() {
  const [booting, setBooting] = useState(true);
  const [initialUser, setInitialUser] = useState(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem("@current_user")
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id && parsed.role) {
          setInitialUser(parsed);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setBooting(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (booting) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#0B1526",
        }}
      >
        <ActivityIndicator size="large" color="#38BDF8" />
      </View>
    );
  }

  return (

    <ThemeProvider>
      <NavigationContainer>

        <Stack.Navigator
          initialRouteName={initialUser ? "Main" : "Login"}
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >

          {/* ==================================================
              LOGIN
          ================================================== */}

          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />


          {/* ==================================================
              DASHBOARD
          ================================================== */}

          <Stack.Screen
            name="Dashboard"
            component={DashboardScreen}
          />


          {/* ==================================================
              PROFILE
          ================================================== */}

          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
          />


          {/* ==================================================
              MAIN
          ================================================== */}

          <Stack.Screen
            name="Main"
            component={MainScreen}
            initialParams={initialUser ? { user: initialUser } : undefined}
          />


          {/* ==================================================
              PANDUAN
          ================================================== */}

          <Stack.Screen
            name="Panduan"
            component={PanduanScreen}
          />


          {/* ==================================================
              TENTANG APLIKASI
          ================================================== */}

          <Stack.Screen
            name="TentangAplikasi"
            component={TentangAplikasiScreen}
          />


          {/* ==================================================
              HUBUNGI ADMIN
          ================================================== */}

          <Stack.Screen
            name="HubungiAdmin"
            component={HubungiAdminScreen}
          />

        </Stack.Navigator>

      </NavigationContainer>
    </ThemeProvider>

  );

}