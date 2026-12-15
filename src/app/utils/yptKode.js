/** Panjang karakter tiap segmen kode YPT (total 29). */
export const YPT_SEGMENTS = {
  lembaga: 2,
  tahun: 2,
  kategori: 3,
  gedung: 3,
  ruangan: 4,
  fakultas: 2,
  prodi: 3,
  pj: 3,
  fungsi: 2,
  pendanaan: 1,
  urut: 4,
};

export const YPT_JENIS = [
  { value: "lembaga", label: "Lembaga", length: 2 },
  { value: "kategori", label: "Kategori Barang", length: 3 },
  { value: "gedung", label: "Gedung", length: 3 },
  { value: "ruangan", label: "Ruangan", length: 4 },
  { value: "fakultas", label: "Fakultas / Direktorat", length: 2 },
  { value: "prodi", label: "Prodi / Unit", length: 3 },
  { value: "pj", label: "Penanggung Jawab", length: 3 },
  { value: "fungsi", label: "Fungsi Barang", length: 2 },
  { value: "pendanaan", label: "Jenis Pendanaan", length: 1 },
];

/** Default SMK Telkom Makassar */
export const YPT_DEFAULTS = {
  lembaga: "32",
  fakultas: "01",
};

export function padYptSegment(value, length) {
  const raw = String(value ?? "").trim();
  if (!raw) return "".padStart(length, "0");
  if (/^\d+$/.test(raw)) return raw.padStart(length, "0").slice(-length);
  return raw.slice(0, length).padEnd(length, "0");
}

export function yearToYpt(tahunOrDate) {
  if (!tahunOrDate) {
    return String(new Date().getFullYear()).slice(-2);
  }
  const s = String(tahunOrDate);
  if (/^\d{4}-\d{2}-\d{2}/.test(s) || /^\d{4}\/\d{2}\/\d{2}/.test(s)) {
    return s.slice(2, 4);
  }
  if (/^\d{4}$/.test(s)) return s.slice(-2);
  if (/^\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return String(d.getFullYear()).slice(-2);
  return String(new Date().getFullYear()).slice(-2);
}

/**
 * Susun 29 karakter kode YPT dari segmen.
 * @returns {{ kode: string, prefix: string, valid: boolean, missing: string[] }}
 */
export function buildYptKode(parts = {}) {
  const fields = [
    ["lembaga", YPT_SEGMENTS.lembaga],
    ["tahun", YPT_SEGMENTS.tahun],
    ["kategori", YPT_SEGMENTS.kategori],
    ["gedung", YPT_SEGMENTS.gedung],
    ["ruangan", YPT_SEGMENTS.ruangan],
    ["fakultas", YPT_SEGMENTS.fakultas],
    ["prodi", YPT_SEGMENTS.prodi],
    ["pj", YPT_SEGMENTS.pj],
    ["fungsi", YPT_SEGMENTS.fungsi],
    ["pendanaan", YPT_SEGMENTS.pendanaan],
    ["urut", YPT_SEGMENTS.urut],
  ];

  const missing = [];
  const segments = [];
  for (const [key, len] of fields) {
    const raw = String(parts[key] ?? "").trim();
    if (!raw) missing.push(key);
    segments.push(padYptSegment(raw, len));
  }

  const kode = segments.join("");
  const prefix = kode.slice(0, 25);
  return {
    kode,
    prefix,
    valid: missing.length === 0 && kode.length === 29,
    missing,
  };
}
