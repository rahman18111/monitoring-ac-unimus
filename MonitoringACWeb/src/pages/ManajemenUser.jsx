import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import API from "../services/api";
import TopbarActions from "../components/TopbarActions";
import "../styles/manajemenUser.css";

export default function ManajemenUser({ defaultRole = "semua" }) {
  const { topbarSlot } = useOutletContext() || {};
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState(defaultRole);

  useEffect(() => {
    setRoleFilter(defaultRole);
  }, [defaultRole]);

  // Modals
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [addForm, setAddForm] = useState({
    nama: "",
    username: "",
    nim: "",
    role: "mahasiswa",
    status: "Aktif",
    password: "",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get("get_users.php");
      if (res.data?.success) {
        setUsers(Array.isArray(res.data.data) ? res.data.data : []);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("LOAD USERS ERROR:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const counts = useMemo(() => {
    const total = users.length;
    const admin = users.filter((u) => u.role === "administrator").length;
    const teknisi = users.filter((u) => u.role === "petugas").length;
    const mhs = users.filter((u) => u.role === "mahasiswa").length;
    return { total, admin, teknisi, mhs };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const keyword = search.toLowerCase().trim();
      const matchKeyword =
        !keyword ||
        String(u.nama || "").toLowerCase().includes(keyword) ||
        String(u.username || "").toLowerCase().includes(keyword) ||
        String(u.nim || "").toLowerCase().includes(keyword);

      const matchRole = roleFilter === "semua" || u.role === roleFilter;
      return matchKeyword && matchRole;
    });
  }, [users, search, roleFilter]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await API.post("add_user.php", addForm);
      if (res.data?.success) {
        setFeedback({
          type: "success",
          text: `Pengguna '${addForm.nama}' berhasil ditambahkan.`,
        });
        setAddModal(false);
        setAddForm({
          nama: "",
          username: "",
          nim: "",
          role: "mahasiswa",
          status: "Aktif",
          password: "",
        });
        await loadUsers();
      } else {
        setFeedback({
          type: "error",
          text: res.data?.message || "Gagal menambahkan pengguna.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editModal) return;

    try {
      setSubmitting(true);
      const res = await API.post("update_user.php", {
        id: editModal.id,
        nama: editModal.nama,
        username: editModal.username,
        nim: editModal.nim,
        role: editModal.role,
        status: editModal.status,
        password: editModal.password || "",
      });

      if (res.data?.success) {
        setFeedback({
          type: "success",
          text: `Pengguna '${editModal.nama}' berhasil diperbarui.`,
        });
        setEditModal(null);
        await loadUsers();
      } else {
        setFeedback({
          type: "error",
          text: res.data?.message || "Gagal memperbarui pengguna.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deleteModal) return;

    try {
      setSubmitting(true);
      const res = await API.post("delete_user.php", { id: deleteModal.id });
      if (res.data?.success) {
        setFeedback({
          type: "success",
          text: `Pengguna '${deleteModal.nama}' berhasil dihapus.`,
        });
        setDeleteModal(null);
        await loadUsers();
      } else {
        setFeedback({
          type: "error",
          text: res.data?.message || "Gagal menghapus pengguna.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="user-page">
      {/* FEEDBACK */}
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
          <button onClick={() => setFeedback({ type: "", text: "" })}>Tutup</button>
        </div>
      )}

      {/* TOOLBAR ATAS: TABS ROLE SEJAJAR DENGAN TOMBOL PERBARUI & TAMBAH PENGGUNA */}
      <div className="page-action-bar">
        <div className="status-counter-tabs">
          <button
            className={`tab-counter ${roleFilter === "semua" ? "active" : ""}`}
            onClick={() => setRoleFilter("semua")}
          >
            <span>Semua Pengguna</span>
            <strong>{counts.total}</strong>
          </button>
          <button
            className={`tab-counter green-tab ${roleFilter === "administrator" ? "active" : ""}`}
            onClick={() => setRoleFilter("administrator")}
          >
            <span>Administrator</span>
            <strong>{counts.admin}</strong>
          </button>
          <button
            className={`tab-counter orange-tab ${roleFilter === "petugas" ? "active" : ""}`}
            onClick={() => setRoleFilter("petugas")}
          >
            <span>Teknisi (Petugas)</span>
            <strong>{counts.teknisi}</strong>
          </button>
          <button
            className={`tab-counter yellow-tab ${roleFilter === "mahasiswa" ? "active" : ""}`}
            onClick={() => setRoleFilter("mahasiswa")}
          >
            <span>Mahasiswa</span>
            <strong>{counts.mhs}</strong>
          </button>
        </div>

        <div className="header-actions">
          <TopbarActions topbarSlot={topbarSlot} onRefresh={loadUsers} loading={loading} />
          <button className="btn-primary" onClick={() => setAddModal(true)}>
            Tambah Pengguna Baru
          </button>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="data-toolbar">
        <div className="search-box">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pengguna, username, atau NIM..."
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch("")}>
              Hapus
            </button>
          )}
        </div>

        <span className="data-count-tag">
          Total: <strong>{filteredUsers.length}</strong> pengguna
        </span>
      </div>

      {/* TABLE */}
      <div className="data-card">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>Mengambil data pengguna...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <h3>Tidak Ada Pengguna</h3>
            <p>Tidak ada pengguna yang cocok dengan pencarian atau filter.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Lengkap</th>
                  <th>ID Login (Username / NIM)</th>
                  <th>Hak Akses / Role</th>
                  <th>Status Akun</th>
                  <th>Tanggal Terdaftar</th>
                  <th style={{ textAlign: "center" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, index) => {
                  const roleLabel =
                    u.role === "administrator"
                      ? "Administrator"
                      : u.role === "petugas"
                      ? "Teknisi AC"
                      : "Mahasiswa";

                  const roleClass =
                    u.role === "administrator"
                      ? "badge-green"
                      : u.role === "petugas"
                      ? "badge-orange"
                      : "badge-yellow";

                  return (
                    <tr key={u.id}>
                      <td className="text-center font-semibold">{index + 1}</td>
                      <td>
                        <strong>{u.nama}</strong>
                      </td>
                      <td>
                        <span>{u.role === "mahasiswa" ? `NIM: ${u.nim}` : u.username}</span>
                      </td>
                      <td>
                        <span className={`status-badge-custom ${roleClass}`}>
                          {roleLabel}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge-custom ${
                            u.status === "Aktif" ? "badge-green" : "badge-red"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <small>{u.created_at ? u.created_at.split(" ")[0] : "-"}</small>
                      </td>
                      <td>
                        <div className="action-buttons-cell">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => setEditModal({ ...u, password: "" })}
                          >
                            Edit
                          </button>
                          {u.id !== 1 && (
                            <button
                              className="btn-action btn-delete"
                              onClick={() => setDeleteModal(u)}
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL TAMBAH USER */}
      {addModal && (
        <div className="modal-backdrop" onClick={() => !submitting && setAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Tambah Pengguna Baru</h2>
              <button
                className="modal-close"
                onClick={() => !submitting && setAddModal(false)}
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="modal-body">
                <div className="form-grid-modal">
                  <div className="modal-field full-width">
                    <label>Nama Lengkap *</label>
                    <input
                      type="text"
                      value={addForm.nama}
                      onChange={(e) => setAddForm({ ...addForm, nama: e.target.value })}
                      placeholder="Contoh: Ahmad Fauzi"
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Role / Hak Akses *</label>
                    <select
                      value={addForm.role}
                      onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                    >
                      <option value="petugas">Teknisi AC (Akses Mobile App)</option>
                      <option value="mahasiswa">Mahasiswa (Akses Mobile App)</option>
                      <option value="administrator">Administrator (Akses Penuh Web & Mobile)</option>
                    </select>
                  </div>

                  <div className="modal-field">
                    <label>Status Akun *</label>
                    <select
                      value={addForm.status}
                      onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>

                  {addForm.role === "mahasiswa" ? (
                    <div className="modal-field full-width">
                      <label>NIM Mahasiswa *</label>
                      <input
                        type="text"
                        value={addForm.nim}
                        onChange={(e) => setAddForm({ ...addForm, nim: e.target.value })}
                        placeholder="Contoh: A11.2023.12345"
                        required
                      />
                    </div>
                  ) : (
                    <div className="modal-field full-width">
                      <label>Username Login *</label>
                      <input
                        type="text"
                        value={addForm.username}
                        onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
                        placeholder="Contoh: teknisi2"
                        required
                      />
                    </div>
                  )}

                  <div className="modal-field full-width">
                    <label>Password Awal *</label>
                    <input
                      type="password"
                      value={addForm.password}
                      onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                      placeholder="Minimal 4 karakter..."
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setAddModal(false)}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Pengguna"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT USER */}
      {editModal && (
        <div className="modal-backdrop" onClick={() => !submitting && setEditModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Pengguna ({editModal.nama})</h2>
              <button
                className="modal-close"
                onClick={() => !submitting && setEditModal(null)}
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="modal-body">
                <div className="form-grid-modal">
                  <div className="modal-field full-width">
                    <label>Nama Lengkap *</label>
                    <input
                      type="text"
                      value={editModal.nama}
                      onChange={(e) => setEditModal({ ...editModal, nama: e.target.value })}
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Role / Hak Akses *</label>
                    <select
                      value={editModal.role}
                      onChange={(e) => setEditModal({ ...editModal, role: e.target.value })}
                      disabled={editModal.id === 1}
                    >
                      <option value="administrator">Administrator</option>
                      <option value="petugas">Teknisi AC (Petugas)</option>
                      <option value="mahasiswa">Mahasiswa</option>
                    </select>
                  </div>

                  <div className="modal-field">
                    <label>Status Akun *</label>
                    <select
                      value={editModal.status}
                      onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}
                      disabled={editModal.id === 1}
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>

                  {editModal.role === "mahasiswa" ? (
                    <div className="modal-field full-width">
                      <label>NIM Mahasiswa *</label>
                      <input
                        type="text"
                        value={editModal.nim || ""}
                        onChange={(e) => setEditModal({ ...editModal, nim: e.target.value })}
                        required
                      />
                    </div>
                  ) : (
                    <div className="modal-field full-width">
                      <label>Username Login *</label>
                      <input
                        type="text"
                        value={editModal.username || ""}
                        onChange={(e) => setEditModal({ ...editModal, username: e.target.value })}
                        required
                      />
                    </div>
                  )}

                  <div className="modal-field full-width">
                    <label>Ganti Password (Kosongkan bila tidak diubah)</label>
                    <input
                      type="password"
                      value={editModal.password || ""}
                      onChange={(e) => setEditModal({ ...editModal, password: e.target.value })}
                      placeholder="Masukkan password baru jika ingin mengubah..."
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditModal(null)}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS USER */}
      {deleteModal && (
        <div className="modal-backdrop" onClick={() => !submitting && setDeleteModal(null)}>
          <div className="modal-card modal-delete" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header delete-header">
              <h2>Konfirmasi Hapus Pengguna</h2>
              <button
                className="modal-close"
                onClick={() => !submitting && setDeleteModal(null)}
              >
                Tutup
              </button>
            </div>

            <div className="modal-body">
              <p className="delete-warning-text">
                Apakah Anda yakin ingin menghapus akun pengguna <strong>{deleteModal.nama}</strong> ({deleteModal.username || deleteModal.nim})?
              </p>
              <p className="delete-subtext">
                Pengguna ini tidak akan dapat login lagi ke sistem Monitoring AC.
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteModal(null)}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDeleteSubmit}
                disabled={submitting}
              >
                {submitting ? "Menghapus..." : "Hapus Pengguna"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
