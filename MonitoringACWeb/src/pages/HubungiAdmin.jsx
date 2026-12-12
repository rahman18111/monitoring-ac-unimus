import React, { useState } from "react";
import "../styles/hubungi.css";

export default function HubungiAdmin() {
  const emailAdmin = "aangabdurrahman128@gmail.com";
  const nomorWhatsApp = "6285291979314";
  const usernameInstagram = "aarrhmnn";

  const [pesan, setPesan] = useState({
    nama: "",
    topik: "Laporan Kerusakan AC",
    pesanText: "",
  });

  const handleKirimWhatsApp = (e) => {
    e.preventDefault();
    const text = encodeURIComponent(
      `*Halo Admin Monitoring AC UNIMUS*\n` +
      `Nama: ${pesan.nama || "-"}\n` +
      `Topik: ${pesan.topik}\n` +
      `Pesan: ${pesan.pesanText || "Mohon bantuan terkait sistem monitoring AC."}`
    );
    window.open(`https://wa.me/${nomorWhatsApp}?text=${text}`, "_blank");
  };

  const handleKirimEmail = () => {
    const subject = encodeURIComponent(`[Monitoring AC UNIMUS] ${pesan.topik}`);
    const body = encodeURIComponent(
      `Halo Admin Monitoring AC UNIMUS,\n\n` +
      `Nama Pengirim: ${pesan.nama || "-"}\n\n` +
      `Pesan:\n${pesan.pesanText || "Saya ingin meminta bantuan teknis terkait aplikasi monitoring AC."}\n\n` +
      `Terima kasih.`
    );
    window.location.href = `mailto:${emailAdmin}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="hubungi-page">
      {/* 3 CONTACT CHANNELS */}
      <div className="contact-cards-grid">
        {/* WHATSAPP */}
        <div className="contact-channel-card whatsapp-channel">
          <h3>WhatsApp Admin</h3>
          <p>Layanan respon cepat chat WhatsApp teknisi & admin sarpras.</p>
          <span className="contact-val">+62 852-9197-9314</span>
          <a
            href={`https://wa.me/${nomorWhatsApp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-channel btn-wa"
          >
            Chat WhatsApp
          </a>
        </div>

        {/* EMAIL */}
        <div className="contact-channel-card email-channel">
          <h3>Email Resmi</h3>
          <p>Kirimkan permohonan tertulis, laporan resmi, atau berkas lampiran.</p>
          <span className="contact-val">{emailAdmin}</span>
          <button onClick={handleKirimEmail} className="btn-channel btn-mail">
            Kirim Email
          </button>
        </div>

        {/* INSTAGRAM */}
        <div className="contact-channel-card ig-channel">
          <h3>Instagram Pengembang</h3>
          <p>Informasi update dan saluran media sosial pengembang.</p>
          <span className="contact-val">@{usernameInstagram}</span>
          <a
            href={`https://instagram.com/${usernameInstagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-channel btn-ig"
          >
            Buka Instagram
          </a>
        </div>
      </div>

      {/* FORM QUICK CONTACT */}
      <div className="quick-message-card">
        <div className="quick-message-head">
          <h3>Kirim Pesan Bantuan Langsung</h3>
          <p>Isi formulir di bawah ini untuk meneruskan pesan langsung ke WhatsApp Administrator:</p>
        </div>

        <form onSubmit={handleKirimWhatsApp} className="quick-form">
          <div className="form-row-2">
            <div className="q-field">
              <label>Nama Pengirim / Teknisi:</label>
              <input
                type="text"
                value={pesan.nama}
                onChange={(e) => setPesan({ ...pesan, nama: e.target.value })}
                placeholder="Masukkan nama Anda..."
                required
              />
            </div>

            <div className="q-field">
              <label>Topik Permintaan:</label>
              <select
                value={pesan.topik}
                onChange={(e) => setPesan({ ...pesan, topik: e.target.value })}
              >
                <option value="Laporan Kerusakan AC">Laporan Kerusakan Unit AC</option>
                <option value="Permintaan Pembersihan / Service">Permintaan Cuci / Service AC</option>
                <option value="Kendala Akun / Login">Kendala Akun & Password</option>
                <option value="Pendaftaran Unit AC Baru">Permintaan Registrasi AC Baru</option>
                <option value="Lainnya">Pertanyaan & Bantuan Lainnya</option>
              </select>
            </div>
          </div>

          <div className="q-field">
            <label>Rincian Pesan / Keterangan Ruangan:</label>
            <textarea
              rows="4"
              value={pesan.pesanText}
              onChange={(e) => setPesan({ ...pesan, pesanText: e.target.value })}
              placeholder="Jelaskan kendala, kode AC, atau lokasi ruangan..."
              required
            />
          </div>

          <div className="form-btn-row">
            <button type="submit" className="btn-primary">
              Kirim Pesan WhatsApp
            </button>
            <button type="button" className="btn-secondary" onClick={handleKirimEmail}>
              Kirim via Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
