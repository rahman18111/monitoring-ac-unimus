import React from "react";
import { createPortal } from "react-dom";

/**
 * Merender tombol Perbarui Data (serta kontrol filter tambahan jika ada)
 * ke dalam slot topbar di sebelah kiri jam digital.
 */
export default function TopbarActions({
  topbarSlot,
  onRefresh,
  loading = false,
  children = null,
}) {
  if (!topbarSlot) return null;

  return createPortal(
    <div className="topbar-page-actions">
      {children}
      {onRefresh && (
        <button
          type="button"
          className="topbar-refresh-btn"
          onClick={onRefresh}
          disabled={loading}
          title="Perbarui Data"
        >
          {loading ? "Memuat..." : "Perbarui Data"}
        </button>
      )}
    </div>,
    topbarSlot
  );
}
