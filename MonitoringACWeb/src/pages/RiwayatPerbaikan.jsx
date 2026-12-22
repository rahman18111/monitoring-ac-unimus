import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import API from "../services/api";
import ACHistoryModal from "../components/ACHistoryModal";
import TopbarActions from "../components/TopbarActions";
import "../styles/dataAC.css";

export default function RiwayatPerbaikan() {
  const { topbarSlot } = useOutletContext() || {};
  const [activities, setActivities] = useState([]);
  const [acList, setAcList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedAC, setSelectedAC] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [actRes, acRes] = await Promise.all([
        API.get("get_recent_activities.php?limit=20"),
        API.get("get_ac.php"),
      ]);
      if (actRes.data?.success) {
        setActivities(Array.isArray(actRes.data.data?.activities) ? actRes.data.data.activities : []);
      } else {
        setActivities([]);
      }
      if (acRes.data?.success) {
        setAcList(Array.isArray(acRes.data.data) ? acRes.data.data : []);
      } else {
        setAcList([]);
      }
    } catch (err) {
      console.error("LOAD RIWAYAT PERBAIKAN ERROR:", err);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredActivities = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return activities;
    return activities.filter((item) => {
      const str = `${item.kode_ac || ""} ${item.gedung || ""} ${item.ruangan || ""} ${item.jenis_peristiwa || ""} ${item.tindakan || ""} ${item.komponen_diganti || ""} ${item.nama_teknisi || ""}`.toLowerCase();
      return str.includes(q);
    });
  }, [activities, search]);

  const openUnitHistory = (item) => {
    const found = acList.find((a) => String(a.id) === String(item.ac_id));
    setSelectedAC(
      found || {
        id: item.ac_id,
        kode_ac: item.kode_ac,
        gedung: item.gedung,
        lantai: item.lantai,
        ruangan: item.ruangan,
        merk: item.merk,
        kapasitas: item.kapasitas,
        status: item.ac_status || "Beroperasi",
      }
    );
  };

  const formatDate = (val) => {
    if (!val) return "-";
    const d = new Date(String(val).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="data-page">
      <TopbarActions topbarSlot={topbarSlot} onRefresh={loadData} loading={loading} />

      <div className="data-toolbar">
        <div className="search-box">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode AC, gedung, teknisi, tindakan, komponen..."
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch("")}>
              Hapus
            </button>
          )}
        </div>
        <span className="data-count-tag">
          Menampilkan: <strong>{filteredActivities.length}</strong> catatan
        </span>
      </div>

      <div className="data-card">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>Memuat riwayat pemeliharaan & perbaikan AC...</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="empty-state">
            <h3>Belum Ada Riwayat Perbaikan</h3>
            <p>Riwayat pemeriksaan, perbaikan, dan penggantian komponen akan tercatat otomatis di sini.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Unit AC & Lokasi</th>
                  <th>Jenis Peristiwa</th>
                  <th>Tindakan & Komponen</th>
                  <th>Teknisi / Validator</th>
                  <th>Kondisi Akhir</th>
                  <th style={{ textAlign: "center" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="date-cell">
                        <strong>{formatDate(item.created_at)}</strong>
                      </div>
                    </td>
                    <td>
                      <div className="location-cell">
                        <span className="gedung-tag">{item.kode_ac || `AC #${item.ac_id}`}</span>
                        <small>
                          Gedung {item.gedung || "-"} • Lt. {item.lantai || "-"} R. {item.ruangan || "-"}
                        </small>
                      </div>
                    </td>
                    <td>
                      <strong>{item.jenis_peristiwa || "-"}</strong>
                    </td>
                    <td>
                      <div style={{ maxWidth: "280px" }}>
                        <div style={{ fontWeight: 600 }}>{item.tindakan || item.deskripsi || "-"}</div>
                        {item.komponen_diganti && (
                          <small style={{ color: "#0284c7" }}>Komponen: {item.komponen_diganti}</small>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="spec-cell">
                        <span>{item.nama_teknisi || "-"}</span>
                        {item.nama_admin && <small>Admin: {item.nama_admin}</small>}
                      </div>
                    </td>
                    <td>
                      <span className="status-badge-custom badge-green">
                        {item.kondisi_sesudah || item.ac_status || "Beroperasi"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons-cell">
                        <button
                          className="btn-action btn-detail"
                          onClick={() => openUnitHistory(item)}
                        >
                          Riwayat Unit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedAC && <ACHistoryModal ac={selectedAC} onClose={() => setSelectedAC(null)} />}
    </div>
  );
}
