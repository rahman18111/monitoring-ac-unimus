import "react-native-gesture-handler";

import React from "react";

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

  return (

    <ThemeProvider>
      <NavigationContainer>

        <Stack.Navigator
          initialRouteName="Login"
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