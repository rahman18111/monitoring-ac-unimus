import axios from "axios";

/**
 * Konfigurasi API Client untuk Web Dashboard
 */
const getBaseURL = () => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Jika diakses via IP jaringan lokal (misal: 192.168.x.x)
    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      return `http://${hostname}/MonitoringAC/api/`;
    }
  }
  return "http://127.0.0.1/MonitoringAC/api/";
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;