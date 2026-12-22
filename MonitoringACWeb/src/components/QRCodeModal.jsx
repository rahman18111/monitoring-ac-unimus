import React, { useRef, useMemo } from "react";
import { generateQRCodeMatrix } from "../utils/qrOffline";
import "../styles/qrModal.css";

export default function QRCodeModal({ ac, onClose }) {
  const printRef = useRef(null);

  const qrText = useMemo(() => {
    if (!ac) return "";
    return ac.kode_ac || `AC-${ac.id}`;
  }, [ac]);

  const matrix = useMemo(() => {
    if (!qrText) return [];
    try {
      return generateQRCodeMatrix(qrText);
    } catch (err) {
      console.error("QR Code Error:", err);
      return [];
    }
  }, [qrText]);

  const handleDownloadPNG = () => {
    if (!matrix || matrix.length === 0) return;
    const canvas = document.createElement("canvas");
    const moduleSize = 18;
    const margin = 48;
    const size = matrix.length * moduleSize + margin * 2;
    canvas.width = size;
    canvas.height = size + 90;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title & Institution
    ctx.fillStyle = "#0c2340";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UNIMUS - SARANA PRASARANA", size / 2, 25);

    // Draw QR Modules
    ctx.fillStyle = "#000000";
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix.length; c++) {
        if (matrix[r][c] === 1) {
          ctx.fillRect(margin + c * moduleSize, margin + r * moduleSize, moduleSize, moduleSize);
        }
      }
    }

    // AC Code subtitle
    ctx.fillStyle = "#004b87";
    ctx.font = "bold 18px monospace";
    ctx.fillText(ac.kode_ac || qrText, size / 2, size + 40);

    ctx.fillStyle = "#555555";
    ctx.font = "12px sans-serif";
    ctx.fillText(`${ac.gedung || ""} • R. ${ac.ruangan || ""}`, size / 2, size + 65);

    const link = document.createElement("a");
    link.download = `QR_${(ac.kode_ac || "AC").replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  if (!ac) return null;

  const size = matrix.length || 21;

  return (
    <div className="qr-modal-overlay" onClick={onClose}>
      <div className="qr-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="qr-modal-header">
          <div>
            <h3>Label QR Code Unit AC</h3>
            <p>Pindai untuk verifikasi unit, riwayat servis, dan aduan kerusakan</p>
          </div>
          <button className="qr-close-btn" onClick={onClose} aria-label="Tutup">
            &times;
          </button>
        </div>

        <div className="qr-modal-body">
          {/* Printable Label Card */}
          <div className="qr-print-card" ref={printRef} id="printable-qr-label">
            <div className="qr-card-top">
              <img src="/assets/logo_unimus.png" alt="UNIMUS" className="qr-unimus-logo" onError={(e) => { e.target.style.display = 'none'; }} />
              <div className="qr-top-text">
                <h4>UNIVERSITAS MUHAMMADIYAH SEMARANG</h4>
                <span>UPT SARANA DAN PRASARANA • MONITORING AC</span>
              </div>
            </div>

            <div className="qr-matrix-box">
              <svg
                viewBox={`-1 -1 ${size + 2} ${size + 2}`}
                className="qr-svg-view"
                shapeRendering="crispEdges"
              >
                <rect x="-1" y="-1" width={size + 2} height={size + 2} fill="#ffffff" />
                {matrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell === 1 ? (
                      <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#000000" />
                    ) : null
                  )
                )}
              </svg>
            </div>

            <div className="qr-card-info">
              <div className="qr-meta-grid">
                <div className="qr-meta-code-row">
                  <span className="lbl">Kode Unit AC:</span>
                  <strong className="qr-code-value">{ac.kode_ac}</strong>
                </div>
                <div>
                  <span className="lbl">Gedung:</span>
                  <strong>{ac.gedung}</strong>
                </div>
                <div>
                  <span className="lbl">Lantai:</span>
                  <strong>{ac.lantai}</strong>
                </div>
                <div>
                  <span className="lbl">Ruangan:</span>
                  <strong>{ac.ruangan}</strong>
                </div>
                <div>
                  <span className="lbl">Merk / PK:</span>
                  <strong>{ac.merk} • {ac.kapasitas} PK</strong>
                </div>
              </div>
            </div>

            <div className="qr-card-footer">
              <small>Scan dengan aplikasi Mobile Monitoring AC UNIMUS</small>
            </div>
          </div>
        </div>

        <div className="qr-modal-actions no-print">
          <button type="button" className="btn-qr-action btn-print" onClick={handlePrint}>
            🖨️ Cetak Label QR
          </button>
          <button type="button" className="btn-qr-action btn-download" onClick={handleDownloadPNG}>
            📥 Unduh Gambar (PNG)
          </button>
          <button type="button" className="btn-qr-action btn-close" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

