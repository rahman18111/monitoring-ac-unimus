import axios from "axios";
import { NativeModules } from "react-native";

// Anda dapat mengisi IP Wi-Fi laptop atau langsung menempel URL Expo (contoh: "exp://192.168.1.4:8081")
// Jika memakai "npm start", IP Wi-Fi akan terdeteksi otomatis lewat EXPO_PUBLIC_SERVER_IP dan deteksi LAN.
const MANUAL_SERVER_IP = "192.168.1.4";

const extractValidLanIp = (rawUrl) => {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;
  const cleaned = rawUrl.trim();
  let host = cleaned;
  if (cleaned.includes("://")) {
    host = cleaned.split("://")[1]?.split("/")[0] || "";
  }
  host = host.split(":")[0]?.trim();
  if (
    host &&
    host !== "localhost" &&
    host !== "127.0.0.1" &&
    host !== "10.0.2.2" &&
    !host.startsWith("192.168.56.") &&
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
  ) {
    return host;
  }
  return null;
};

const detectLanHost = () => {
  try {
    const sourceConst = NativeModules?.SourceCode?.getConstants?.();
    const expConst =
      NativeModules?.ExponentConstants?.getConstants?.() ||
      NativeModules?.ExponentConstants;
    const candidates = [
      sourceConst?.scriptURL,
      NativeModules?.SourceCode?.scriptURL,
      expConst?.experienceUrl,
      expConst?.linkingUri,
      expConst?.debuggerHost,
      expConst?.hostUri,
      expConst?.manifest?.debuggerHost,
      expConst?.manifest?.hostUri,
      expConst?.manifest2?.extra?.expoClient?.hostUri,
      expConst?.manifest2?.extra?.expoGo?.debuggerHost,
    ];

    for (const candidate of candidates) {
      const ip = extractValidLanIp(candidate);
      if (ip) return ip;
    }
  } catch {
    // ignore
  }
  return null;
};

const envHost = process.env.EXPO_PUBLIC_SERVER_IP;

export const SERVER_IP =
  extractValidLanIp(envHost) ||
  detectLanHost() ||
  extractValidLanIp(MANUAL_SERVER_IP) ||
  "localhost";

const API = axios.create({
  baseURL: `http://${SERVER_IP}/MonitoringAC/api/`,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
