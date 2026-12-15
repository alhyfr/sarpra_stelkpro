"use client";

import { useMemo, useRef, useState } from "react";
import Modal from "@/components/Modal";
import Button from "@/components/Button";
import api from "@/app/utils/Api";
import { YPT_JENIS, padYptSegment } from "@/app/utils/yptKode";
import { Download, Upload } from "lucide-react";

function normalizeHeader(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function pickField(row, aliases = []) {
  for (const key of Object.keys(row || {})) {
    const n = normalizeHeader(key);
    if (aliases.includes(n)) return row[key];
  }
  return undefined;
}

function parseStatus(value) {
  const s = String(value ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "on";
  if (["off", "0", "nonaktif", "tidak", "false"].includes(s)) return "off";
  return "on";
}

async function parseExcelFile(file) {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return rows;
}

function mapRowsToItems(rows, expectedLength) {
  const items = [];
  const errors = [];

  rows.forEach((row, index) => {
    let kodeRaw = pickField(row, [
      "kode",
      "kode_barang",
      "kode_gedung",
      "kode_ruangan",
      "kode_lembaga",
      "kode_fakultas",
      "kode_prodi",
      "kode_pj",
      "kode_fungsi",
      "kode_pendanaan",
      "code",
    ]);
    let namaRaw = pickField(row, [
      "nama",
      "nama_barang",
      "nama_gedung",
      "nama_ruangan",
      "nama_lembaga",
      "nama_fakultas",
      "nama_prodi",
      "penanggung_jawab",
      "fungsi_barang",
      "jenis_pendanaan",
      "name",
      "uraian",
    ]);
    const ketRaw = pickField(row, ["ket", "keterangan", "deskripsi", "notes"]);
    const statusRaw = pickField(row, ["status"]);

    // Fallback: dua kolom pertama jika header tidak dikenali
    if ((kodeRaw === undefined || namaRaw === undefined) && row && typeof row === "object") {
      const values = Object.values(row);
      if (kodeRaw === undefined) kodeRaw = values[0];
      if (namaRaw === undefined) namaRaw = values[1];
    }

    let kode = String(kodeRaw ?? "").trim();
    if (kode.endsWith(".0") && /^\d+\.0$/.test(kode)) {
      kode = kode.slice(0, -2);
    }
    const nama = String(namaRaw ?? "").trim();

    if (!kode && !nama) return;

    if (!kode || !nama) {
      errors.push(`Baris ${index + 2}: kode/nama kosong`);
      return;
    }

    if (/^\d+$/.test(kode) && expectedLength) {
      kode = padYptSegment(kode, expectedLength);
    }

    if (expectedLength && kode.length !== expectedLength) {
      errors.push(
        `Baris ${index + 2}: kode "${kode}" harus ${expectedLength} karakter`
      );
      return;
    }

    items.push({
      kode,
      nama,
      ket: ketRaw !== undefined && String(ketRaw).trim() !== "" ? String(ketRaw).trim() : "",
      status: parseStatus(statusRaw),
    });
  });

  return { items, errors };
}

async function downloadTemplate(jenis, label, length) {
  const XLSX = await import("xlsx");
  const sampleKode = "0".repeat(Math.max(length, 1)).slice(0, length) || "0";
  const rows = [
    { kode: sampleKode, nama: `Contoh ${label}`, ket: "", status: "on" },
  ];
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Master");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `template-kode-ypt-${jenis}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ImportYptModal({
  show = false,
  onClose = null,
  onSuccess = null,
  jenis = "kategori",
}) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState([]);
  const [parseErrors, setParseErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const meta = useMemo(
    () => YPT_JENIS.find((j) => j.value === jenis) || { label: jenis, length: 0 },
    [jenis]
  );

  const resetState = () => {
    setFileName("");
    setPreview([]);
    setParseErrors([]);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    resetState();
    if (onClose) onClose();
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    setResult(null);
    if (!file) {
      resetState();
      return;
    }
    setFileName(file.name);
    try {
      const rows = await parseExcelFile(file);
      const mapped = mapRowsToItems(rows, meta.length);
      setPreview(mapped.items);
      setParseErrors(mapped.errors);
    } catch (error) {
      console.error(error);
      setPreview([]);
      setParseErrors([error.message || "Gagal membaca file Excel"]);
    }
  };

  const handleImport = async () => {
    if (preview.length === 0) {
      alert("Tidak ada baris valid untuk diimpor");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/sp/ypt-master/import", {
        jenis,
        items: preview,
      });
      if (res.data?.status !== "success") {
        throw new Error(res.data?.message || "Import gagal");
      }
      setResult(res.data.data || null);
      if (onSuccess) onSuccess(res.data);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || error.message || "Import gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onClose={handleClose}
      title={`Import Excel — ${meta.label}`}
      width="760px"
      maxHeight="90vh"
      closeOnOverlayClick={false}
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Upload file Excel untuk tab <strong>{meta.label}</strong>. Kolom
          wajib: <code>kode</code>, <code>nama</code>. Opsional:{" "}
          <code>ket</code>, <code>status</code> (on/off). Kode numerik akan
          dipad ke {meta.length} digit. Baris dengan kode sama akan di-update.
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => downloadTemplate(jenis, meta.label, meta.length)}
          >
            <Download className="mr-1 h-4 w-4" />
            Unduh template
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="mr-1 h-4 w-4" />
            Pilih file
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        {fileName ? (
          <div className="text-sm text-gray-700 dark:text-gray-200">
            File: <span className="font-medium">{fileName}</span> —{" "}
            {preview.length} baris siap impor
          </div>
        ) : null}

        {parseErrors.length > 0 ? (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
            <div className="font-medium">Peringatan parsing</div>
            <ul className="mt-1 list-disc pl-5">
              {parseErrors.slice(0, 8).map((err) => (
                <li key={err}>{err}</li>
              ))}
              {parseErrors.length > 8 ? (
                <li>...dan {parseErrors.length - 8} lainnya</li>
              ) : null}
            </ul>
          </div>
        ) : null}

        {preview.length > 0 ? (
          <div className="max-h-56 overflow-auto rounded-md border border-gray-200 dark:border-gray-700">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-3 py-2 text-left">Kode</th>
                  <th className="px-3 py-2 text-left">Nama</th>
                  <th className="px-3 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 30).map((row) => (
                  <tr
                    key={`${row.kode}-${row.nama}`}
                    className="border-t border-gray-100 dark:border-gray-700"
                  >
                    <td className="px-3 py-1.5 font-mono">{row.kode}</td>
                    <td className="px-3 py-1.5">{row.nama}</td>
                    <td className="px-3 py-1.5">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 30 ? (
              <div className="border-t border-gray-100 px-3 py-2 text-xs text-gray-500 dark:border-gray-700">
                Menampilkan 30 dari {preview.length} baris
              </div>
            ) : null}
          </div>
        ) : null}

        {result ? (
          <div className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-900 dark:border-green-700 dark:bg-green-950/40 dark:text-green-100">
            Import selesai: {result.inserted} baru, {result.updated} diupdate,{" "}
            {result.skipped} dilewati (total {result.total}).
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Tutup
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            loading={loading}
            disabled={preview.length === 0}
          >
            Import {preview.length > 0 ? `(${preview.length})` : ""}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
