const os = require("os");
const { spawn } = require("child_process");

function detectActiveLanIp() {
  const ifaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, addrs] of Object.entries(ifaces)) {
    if (!Array.isArray(addrs)) continue;
    const lowerName = name.toLowerCase();
    if (
      lowerName.includes("virtual") ||
      lowerName.includes("vbox") ||
      lowerName.includes("vmware") ||
      lowerName.includes("hyper-v") ||
      lowerName.includes("vethernet") ||
      lowerName.includes("loopback")
    ) {
      continue;
    }

    for (const addr of addrs) {
      if (addr.family !== "IPv4" || addr.internal) continue;
      if (addr.address.startsWith("192.168.56.")) continue;

      const isWifi =
        lowerName.includes("wi-fi") ||
        lowerName.includes("wifi") ||
        lowerName.includes("wlan") ||
        lowerName.includes("wireless");
      candidates.push({ ip: addr.address, score: isWifi ? 2 : 1, name });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.ip || null;
}

const lanIp = process.env.EXPO_PUBLIC_SERVER_IP || detectActiveLanIp();
const env = { ...process.env };

if (lanIp) {
  env.EXPO_PUBLIC_SERVER_IP = lanIp;
  env.REACT_NATIVE_PACKAGER_HOSTNAME = lanIp;
  console.log(`[MonitoringAC] Server & Expo LAN IP otomatis: ${lanIp}`);
} else {
  console.log("[MonitoringAC] LAN IP tidak terdeteksi, memakai konfigurasi default api.js");
}

const extraArgs = process.argv.slice(2);
const child = spawn("npx", ["expo", "start", ...extraArgs], {
  stdio: "inherit",
  shell: true,
  env,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
