import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import API from "../services/api";
import TopbarActions from "../components/TopbarActions";
import "../styles/laporan.css";

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export default function Laporan({ defaultTab = "inventaris" }) {
  const { topbarSlot } = useOutletContext() || {};
  const [activeTab, setActiveTab] = useState(defaultTab); // 'inventaris' | 'bulanan'

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // State Laporan Inventaris
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterGedung, setFilterGedung] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [nomorSurat, setNomorSurat] = useState(
    `001/SARPRAS-AC/UNIMUS/${new Date().getMonth() + 1}/${new Date().getFullYear()}`
  );
  const [penanggungJawab, setPenanggungJawab] = useState("Koordinator Sarana & Prasarana");

  // State Rekapitulasi Laporan Bulanan
  const [selectedBulan, setSelectedBulan] = useState(new Date().getMonth() + 1);
  const [selectedTahun, setSelectedTahun] = useState(new Date().getFullYear());
  const [selectedTeknisi, setSelectedTeknisi] = useState("");
  const [rekapBulanan, setRekapBulanan] = useState(null);
  const [loadingBulanan, setLoadingBulanan] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await API.get("get_ac.php");
      if (response.data?.success) {
        setData(Array.isArray(response.data.data) ? response.data.data : []);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("LAPORAN LOAD ERROR:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const loadRekapBulanan = async () => {
    try {
      setLoadingBulanan(true);
      const res = await API.get(
        `get_rekap_bulanan.php?bulan=${selectedBulan}&tahun=${selectedTahun}&gedung=${encodeURIComponent(
          filterGedung
        )}&teknisi_id=${encodeURIComponent(selectedTeknisi)}`
      );
      if (res.data?.success) {
        setRekapBulanan(res.data.data);
      } else {
        setRekapBulanan(null);
      }
    } catch (err) {
      console.error("LOAD REKAP BULANAN ERROR:", err);
      setRekapBulanan(null);
    } finally {
      setLoadingBulanan(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab === "bulanan") {
      loadRekapBulanan();
    }
  }, [activeTab, selectedBulan, selectedTahun, filterGedung, selectedTeknisi]);

  const normalizeStatus = (status) => {
    const s = String(status || "").trim().toLowerCase();
    if (s.includes("perlu service") || s.includes("perlu servis")) return "Perlu Service";
    if (s.includes("service") || s.includes("servis") || s.includes("perbaikan")) return "Service";
    if (s.includes("rusak") || s.includes("error")) return "Rusak";
    return "Beroperasi";
  };

  const gedungList = useMemo(() => {
    const set = new Set();
    data.forEach((item) => {
      if (item.gedung) set.add(String(item.gedung).trim().toUpperCase());
    });
    return ["Semua", ...Array.from(set)];
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchGedung =
        filterGedung === "Semua" ||
        String(item.gedung || "").trim().toUpperCase() === filterGedung.toUpperCase();

      const st = normalizeStatus(item.status);
      const matchStatus = filterStatus === "Semua" || st === filterStatus;

      return matchGedung && matchStatus;
    });
  }, [data, filterGedung, filterStatus]);

  const summary = useMemo(() => {
    const total = filteredData.length;
    const beroperasi = filteredData.filter((i) => normalizeStatus(i.status) === "Beroperasi").length;
    const perluService = filteredData.filter((i) => normalizeStatus(i.status) === "Perlu Service").length;
    const service = filteredData.filter((i) => normalizeStatus(i.status) === "Service").length;
    const rusak = filteredData.filter((i) => normalizeStatus(i.status) === "Rusak").length;
    return { total, beroperasi, perluService, service, rusak };
  }, [filteredData]);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const todayFormatted = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="laporan-page">
      {/* TOOLBAR ATAS SEJAJAR: TAB LAPORAN & TOMBOL SEGARKAN + CETAK */}
      <div className="page-action-bar no-print">
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            className={`btn-action ${activeTab === "inventaris" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setActiveTab("inventaris")}
            style={{ padding: "0.6rem 1.25rem", fontWeight: "700" }}
          >
            📋 Laporan Inventaris & Status AC
          </button>
          <button
            className={`btn-action ${activeTab === "bulanan" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setActiveTab("bulanan")}
            style={{ padding: "0.6rem 1.25rem", fontWeight: "700" }}
          >
            📊 Rekapitulasi Laporan Bulanan Pemeliharaan
          </button>
        </div>

        <div className="header-actions">
          <TopbarActions
            topbarSlot={topbarSlot}
            onRefresh={() => (activeTab === "inventaris" ? loadData() : loadRekapBulanan())}
            loading={activeTab === "inventaris" ? loading : loadingBulanan}
          />
          <button className="btn-primary" onClick={handlePrint}>
            🖨️ Cetak Laporan (Print / PDF)
          </button>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="laporan-control-card no-print">
        <h3>Pengaturan Filter Laporan</h3>
        <div className="control-grid">
          {activeTab === "bulanan" && (
            <>
              <div className="form-group">
                <label>Bulan Rekap:</label>
                <select
                  value={selectedBulan}
                  onChange={(e) => setSelectedBulan(Number(e.target.value))}
                >
                  {NAMA_BULAN.map((bln, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      {bln}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Tahun Rekap:</label>
                <select
                  value={selectedTahun}
                  onChange={(e) => setSelectedTahun(Number(e.target.value))}
                >
                  {[2024, 2025, 2026, 2027].map((thn) => (
                    <option key={thn} value={thn}>
                      {thn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Filter Teknisi:</label>
                <select
                  value={selectedTeknisi}
                  onChange={(e) => setSelectedTeknisi(e.target.value)}
                >
                  <option value="">Semua Teknisi</option>
                  {rekapBulanan?.daftar_teknisi?.map((tek) => (
                    <option key={tek.id} value={tek.id}>
                      {tek.nama} ({tek.username})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Filter Gedung:</label>
            <select
              value={filterGedung}
              onChange={(e) => setFilterGedung(e.target.value)}
            >
              {gedungList.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {activeTab === "inventaris" && (
            <div className="form-group">
              <label>Filter Status AC:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="Semua">Semua Status</option>
                <option value="Beroperasi">Beroperasi</option>
                <option value="Perlu Service">Perlu Service</option>
                <option value="Service">Sedang Service</option>
                <option value="Rusak">Rusak</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label>Nomor Surat / Dokumen:</label>
            <input
              type="text"
              value={nomorSurat}
              onChange={(e) => setNomorSurat(e.target.value)}
              placeholder="Contoh: 001/SARPRAS-AC/UNIMUS/11/2026"
            />
          </div>

          <div className="form-group">
            <label>Penanggung Jawab:</label>
            <input
              type="text"
              value={penanggungJawab}
              onChange={(e) => setPenanggungJawab(e.target.value)}
              placeholder="Koordinator Sarpras"
            />
          </div>
        </div>
      </div>

      {/* ==============================================================
          HALAMAN RESMI YANG AKAN DICETAK (PRINTABLE REPORT SHEET)
      ============================================================== */}
      <div className="printable-report-sheet">
        {/* KOP SURAT RESMI UNIMUS */}
        <div className="report-kop-surat">
          <div className="kop-logo-box">
            <img src="/assets/logo_unimus.png" alt="Logo UNIMUS" onError={(e) => { e.target.style.display = 'none'; }} />
          </div>

          <div className="kop-text-box">
            <h2>MAJELIS PENDIDIKAN TINGGI PENELITIAN DAN PENGEMBANGAN</h2>
            <h1>UNIVERSITAS MUHAMMADIYAH SEMARANG</h1>
            <h3>UPT SARANA DAN PRASARANA</h3>
            <p>Jl. Kedungmundu Raya No.18, Kedungmundu, Kec. Tembalang, Kota Semarang, Jawa Tengah 50273</p>
            <p>Laman: https://unimus.ac.id • Sistem Informasi Monitoring & Pemeliharaan AC</p>
          </div>
        </div>

        <div className="report-divider-double" />

        {/* ==============================================================
            KONTEN TAB 1: LAPORAN INVENTARIS AC
        ============================================================== */}
        {activeTab === "inventaris" && (
          <>
            <div className="report-title-section">
              <h4>LAPORAN REKAPITULASI INVENTARIS & STATUS UNIT AC</h4>
              <span className="report-doc-number">Nomor Dokumen: {nomorSurat}</span>
              <span className="report-meta-date">Tanggal Cetak: {todayFormatted}</span>
            </div>

            <div className="report-params">
              <div><strong>Kategori Gedung:</strong> {filterGedung}</div>
              <div><strong>Filter Kondisi:</strong> {filterStatus}</div>
              <div><strong>Total Unit Dicetak:</strong> {summary.total} Unit</div>
            </div>

            <div className="report-summary-box">
              <div className="rep-stat-item">
                <span>Total Unit AC</span>
                <strong>{summary.total}</strong>
              </div>
              <div className="rep-stat-item">
                <span>Beroperasi Normal</span>
                <strong>{summary.beroperasi}</strong>
              </div>
              <div className="rep-stat-item">
                <span>Perlu Service</span>
                <strong>{summary.perluService}</strong>
              </div>
              <div className="rep-stat-item">
                <span>Sedang Service</span>
                <strong>{summary.service}</strong>
              </div>
              <div className="rep-stat-item">
                <span>Kondisi Rusak</span>
                <strong>{summary.rusak}</strong>
              </div>
            </div>

            <table className="report-table">
              <thead>
                <tr>
                  <th style={{ width: "35px" }}>No</th>
                  <th>Kode AC</th>
                  <th>Gedung</th>
                  <th>Lt.</th>
                  <th>Ruangan</th>
                  <th>Merek</th>
                  <th>PK</th>
                  <th>Status</th>
                  <th>Mulai Operasi</th>
                  <th>Service Terakhir</th>
                  <th>Service Berikutnya</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="11" style={{ textAlign: "center", padding: "20px" }}>
                      Tidak ada data unit AC yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item, index) => {
                    const st = normalizeStatus(item.status);
                    return (
                      <tr key={item.id}>
                        <td style={{ textAlign: "center" }}>{index + 1}</td>
                        <td><strong>{item.kode_ac}</strong></td>
                        <td>{item.gedung}</td>
                        <td style={{ textAlign: "center" }}>{item.lantai}</td>
                        <td>{item.ruangan}</td>
                        <td>{item.merk}</td>
                        <td style={{ textAlign: "center" }}>{item.kapasitas}</td>
                        <td>
                          <span className={`status-pill ${st.toLowerCase().replace(/\s+/g, "-")}`}>
                            {st}
                          </span>
                        </td>
                        <td>{formatDate(item.tanggal_mulai_operasi)}</td>
                        <td>{formatDate(item.tanggal_service_terakhir)}</td>
                        <td><strong>{formatDate(item.tanggal_service_berikutnya)}</strong></td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </>
        )}

        {/* ==============================================================
            KONTEN TAB 2: REKAPITULASI LAPORAN BULANAN PEMELIHARAAN
        ============================================================== */}
        {activeTab === "bulanan" && (
          <>
            <div className="report-title-section">
              <h4>REKAPITULASI LAPORAN BULANAN PEMELIHARAAN & PERBAIKAN AC</h4>
              <span className="report-doc-number">Nomor Dokumen: {nomorSurat}</span>
              <span className="report-meta-date">
                Periode: <strong>{NAMA_BULAN[selectedBulan - 1]} {selectedTahun}</strong> • Tanggal Cetak: {todayFormatted}
              </span>
            </div>

            {loadingBulanan ? (
              <div style={{ padding: "3rem", textAlign: "center" }}>
                <p>Memuat rekapitulasi data pemeliharaan bulanan...</p>
              </div>
            ) : !rekapBulanan ? (
              <p style={{ textAlign: "center", padding: "2rem" }}>Data rekapitulasi bulanan tidak ditemukan.</p>
            ) : (
              <>
                {/* KPI STATS BULANAN */}
                <div className="report-summary-box">
                  <div className="rep-stat-item">
                    <span>Total Pemeliharaan</span>
                    <strong>{rekapBulanan.summary?.total_pemeliharaan || 0}</strong>
                  </div>
                  <div className="rep-stat-item">
                    <span>Servis Rutin Selesai</span>
                    <strong style={{ color: "#059669" }}>{rekapBulanan.summary?.total_servis_rutin || 0}</strong>
                  </div>
                  <div className="rep-stat-item">
                    <span>Perbaikan Selesai</span>
                    <strong style={{ color: "#0284c7" }}>{rekapBulanan.summary?.total_perbaikan_selesai || 0}</strong>
                  </div>
                  <div className="rep-stat-item">
                    <span>Aduan Masuk</span>
                    <strong style={{ color: "#b45309" }}>{rekapBulanan.summary?.total_aduan_masuk || 0}</strong>
                  </div>
                  <div className="rep-stat-item">
                    <span>AC Beroperasi Kampus</span>
                    <strong style={{ color: "#15803d" }}>{rekapBulanan.summary?.total_ac_beroperasi || 0} Unit</strong>
                  </div>
                </div>

                {/* TABEL KINERJA TEKNISI & KOMPONEN DIGANTI */}
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1rem", margin: "1rem 0" }}>
                  <div>
                    <h5 style={{ margin: "0 0 0.5rem 0", color: "#0f172a" }}>Kinerja Teknisi Bulan Ini:</h5>
                    <table className="report-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Nama Teknisi</th>
                          <th style={{ textAlign: "center" }}>Servis Rutin</th>
                          <th style={{ textAlign: "center" }}>Perbaikan Selesai</th>
                          <th style={{ textAlign: "center" }}>Total Ditangani</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rekapBulanan.teknisi_performance?.length === 0 ? (
                          <tr><td colSpan="4" style={{ textAlign: "center" }}>Tidak ada aktivitas teknisi</td></tr>
                        ) : (
                          rekapBulanan.teknisi_performance.map((tek, idx) => (
                            <tr key={idx}>
                              <td><strong>{tek.nama}</strong></td>
                              <td style={{ textAlign: "center" }}>{tek.servis}</td>
                              <td style={{ textAlign: "center" }}>{tek.perbaikan}</td>
                              <td style={{ textAlign: "center" }}><strong>{tek.total_penanganan}</strong></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <h5 style={{ margin: "0 0 0.5rem 0", color: "#0f172a" }}>Komponen / Suku Cadang Diganti:</h5>
                    <table className="report-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Nama Komponen / Spare Part</th>
                          <th style={{ textAlign: "center" }}>Jumlah Unit Diganti</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.keys(rekapBulanan.komponen_diganti || {}).length === 0 ? (
                          <tr><td colSpan="2" style={{ textAlign: "center" }}>Tidak ada pergantian suku cadang</td></tr>
                        ) : (
                          Object.entries(rekapBulanan.komponen_diganti).map(([part, count], idx) => (
                            <tr key={idx}>
                              <td>{part}</td>
                              <td style={{ textAlign: "center" }}><strong>{count} kali</strong></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* TABEL PEKERJAAN TERVALIDASI & DISETUJUI ADMIN */}
                <h5 style={{ margin: "1.25rem 0 0.5rem 0", color: "#0f172a" }}>
                  Daftar Pekerjaan Perbaikan yang Telah Disetujui Administrator:
                </h5>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th style={{ width: "30px" }}>No</th>
                      <th>Nomor Tiket</th>
                      <th>Kode AC</th>
                      <th>Jenis Kerusakan</th>
                      <th>Tanggal Lapor</th>
                      <th>Pelapor</th>
                      <th>Teknisi</th>
                      <th>Tindakan Perbaikan</th>
                      <th>Tanggal Selesai</th>
                      <th>Status Akhir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!rekapBulanan.pekerjaan_disetujui || rekapBulanan.pekerjaan_disetujui.length === 0) ? (
                      <tr>
                        <td colSpan="10" style={{ textAlign: "center", padding: "18px" }}>
                          Belum ada tiket perbaikan yang disetujui Administrator pada periode filter ini.
                        </td>
                      </tr>
                    ) : (
                      rekapBulanan.pekerjaan_disetujui.map((job, idx) => (
                        <tr key={job.nomor_tiket || idx}>
                          <td style={{ textAlign: "center" }}>{idx + 1}</td>
                          <td><strong>{job.nomor_tiket}</strong></td>
                          <td>{job.kode_ac}</td>
                          <td>{job.jenis_kerusakan}</td>
                          <td>{formatDate(job.tanggal_lapor)}</td>
                          <td>{job.nama_pelapor || "-"}</td>
                          <td><strong>{job.nama_teknisi || "-"}</strong></td>
                          <td>
                            {job.tindakan_perbaikan}
                            {job.komponen_diganti && job.komponen_diganti !== "-" && (
                              <div style={{ fontSize: "0.75rem", color: "#b45309" }}>
                                Sparepart: {job.komponen_diganti}
                              </div>
                            )}
                          </td>
                          <td><strong>{formatDate(job.tanggal_selesai)}</strong></td>
                          <td>
                            <span className="status-pill beroperasi">
                              {job.status_akhir || "Selesai"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </>
            )}
          </>
        )}

        {/* CATATAN RESMI */}
        <div className="report-notes">
          <strong>Catatan & Ketentuan Sarpras:</strong>
          <ol>
            <li>Seluruh unit yang telah diperbaiki telah melewati proses validasi ganda oleh Administrator Sarpras sebelum dipulihkan menjadi status Beroperasi.</li>
            <li>Rekam jejak setiap unit tersimpan secara terpusat pada Sistem Riwayat AC UNIMUS untuk referensi teknisi selanjutnya.</li>
            <li>Jadwal jatuh tempo pemeliharaan berikutnya otomatis dihitung 90 hari setelah tanggal servis/perbaikan terakhir.</li>
          </ol>
        </div>

        {/* TANDA TANGAN RESMI */}
        <div className="report-signature-section">
          <div className="signature-box">
            <p>Mengetahui,</p>
            <p className="signature-role">Kabag. Rumah Tangga & Sarpras</p>
            <div className="signature-space" />
            <p className="signature-name">( __________________________ )</p>
            <small>NIP. ........................................</small>
          </div>

          <div className="signature-box">
            <p>Semarang, {todayFormatted}</p>
            <p className="signature-role">{penanggungJawab}</p>
            <div className="signature-space" />
            <p className="signature-name">( __________________________ )</p>
            <small>NIP. ........................................</small>
          </div>
        </div>
      </div>
    </div>
  );
}
