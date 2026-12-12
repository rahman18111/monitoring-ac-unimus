import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ThemeContext = createContext({
  theme: "light",
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("light");

  useEffect(() => {
    AsyncStorage.getItem("@app_theme")
      .then((saved) => {
        if (saved === "dark" || saved === "light") {
          setThemeState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setTheme = async (newTheme) => {
    const val = newTheme === "dark" ? "dark" : "light";
    setThemeState(val);
    try {
      await AsyncStorage.setItem("@app_theme", val);
    } catch (e) {
      console.error("FAILED TO SAVE THEME:", e);
    }
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
  };

  const isDark = theme === "dark";

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => useContext(ThemeContext);
export default ThemeContext;

