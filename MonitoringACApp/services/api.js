import axios from "axios";

// Konfigurasi alamat host XAMPP melalui environment variable Expo (lihat .env.example)
export const SERVER_IP = process.env.EXPO_PUBLIC_SERVER_IP || "localhost";

const API = axios.create({
  baseURL: `http://${SERVER_IP}/MonitoringAC/api/`,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
