"use client";

import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import ASelect from "@/components/ASelect";
import AInput from "@/components/AInput";
import Button from "@/components/Button";
import api from "@/app/utils/Api";
import {
  YPT_DEFAULTS,
  buildYptKode,
  yearToYpt,
} from "@/app/utils/yptKode";
import { Hash, RefreshCw } from "lucide-react";

function toOptions(list = []) {
  return (list || []).map((item) => ({
    value: item.kode,
    label: `${item.kode} — ${item.nama}`,
  }));
}

export default function KodeYptModal({
  show = false,
  onClose = null,
  onApply = null,
  initialTahun = null,
  initialKode = "",
}) {
  const [options, setOptions] = useState({});
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [loadingUrut, setLoadingUrut] = useState(false);
  const [form, setForm] = useState({
    lembaga: YPT_DEFAULTS.lembaga,
    tahun: yearToYpt(initialTahun),
    kategori: "",
    gedung: "",
    ruangan: "",
    fakultas: YPT_DEFAULTS.fakultas,
    prodi: "",
    pj: "",
    fungsi: "",
    pendanaan: "",
    urut: "0001",
  });

  useEffect(() => {
    if (!show) return;
    setForm((prev) => ({
      ...prev,
      lembaga: prev.lembaga || YPT_DEFAULTS.lembaga,
      fakultas: prev.fakultas || YPT_DEFAULTS.fakultas,
      tahun: yearToYpt(initialTahun),
    }));
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, initialTahun]);

  const loadOptions = async () => {
    setLoadingOptions(true);
    try {
      const res = await api.get("/sp/ypt-master/opsi");
      if (res.data?.status === "success") {
        setOptions(res.data.data || {});
      }
    } catch (error) {
      console.error("Gagal memuat opsi YPT:", error);
      setOptions({});
    } finally {
      setLoadingOptions(false);
    }
  };

  const built = useMemo(() => buildYptKode(form), [form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const refreshUrut = async () => {
    const { prefix, missing } = buildYptKode({ ...form, urut: "0001" });
    const needed = missing.filter((k) => k !== "urut");
    if (needed.length > 0) {
      alert("Lengkapi segmen terlebih dahulu sebelum mengambil nomor urut.");
      return;
    }
    setLoadingUrut(true);
    try {
      const res = await api.get("/sp/ypt-master/next-urut", {
        params: { prefix },
      });
      const next = res.data?.data?.next_urut;
      if (next) {
        setForm((prev) => ({ ...prev, urut: next }));
      }
    } catch (error) {
      console.error("Gagal mengambil nomor urut:", error);
      alert(error.response?.data?.message || "Gagal mengambil nomor urut");
    } finally {
      setLoadingUrut(false);
    }
  };

  const handleApply = () => {
    const result = buildYptKode(form);
    if (!result.valid) {
      alert("Lengkapi semua segmen penomoran YPT terlebih dahulu.");
      return;
    }
    if (onApply) onApply(result.kode);
    if (onClose) onClose();
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Susun Kode YPT"
      width="920px"
      maxHeight="90vh"
      closeOnOverlayClick={false}
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Pilih segmen penomoran sesuai master YPT. Setelah diterapkan, field
          Kode YPT di form inventaris akan terisi otomatis. Kode YPT tetap
          opsional — Anda bisa menutup modal tanpa menerapkan.
        </p>

        {loadingOptions ? (
          <div className="py-8 text-center text-sm text-gray-500">
            Memuat master kode YPT...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <ASelect
              id="lembaga"
              name="lembaga"
              label="Lembaga (AA)"
              value={form.lembaga}
              onChange={handleChange}
              options={toOptions(options.lembaga)}
              required
            />
            <AInput
              id="tahun"
              name="tahun"
              icon={Hash}
              label="Tahun Pengadaan (BB)"
              placeholder="25"
              value={form.tahun}
              onChange={handleChange}
              helperText="2 digit tahun, contoh 25 untuk 2025"
              required
            />
            <ASelect
              id="kategori"
              name="kategori"
              label="Kategori Barang (CCC)"
              value={form.kategori}
              onChange={handleChange}
              options={toOptions(options.kategori)}
              required
            />
            <ASelect
              id="gedung"
              name="gedung"
              label="Gedung (DDD)"
              value={form.gedung}
              onChange={handleChange}
              options={toOptions(options.gedung)}
              required
            />
            <ASelect
              id="ruangan"
              name="ruangan"
              label="Ruangan (EEEE)"
              value={form.ruangan}
              onChange={handleChange}
              options={toOptions(options.ruangan)}
              required
            />
            <ASelect
              id="fakultas"
              name="fakultas"
              label="Fakultas / Direktorat (FF)"
              value={form.fakultas}
              onChange={handleChange}
              options={toOptions(options.fakultas)}
              required
            />
            <ASelect
              id="prodi"
              name="prodi"
              label="Prodi / Unit (GGG)"
              value={form.prodi}
              onChange={handleChange}
              options={toOptions(options.prodi)}
              required
            />
            <ASelect
              id="pj"
              name="pj"
              label="Penanggung Jawab (HHH)"
              value={form.pj}
              onChange={handleChange}
              options={toOptions(options.pj)}
              required
            />
            <ASelect
              id="fungsi"
              name="fungsi"
              label="Fungsi Barang (II)"
              value={form.fungsi}
              onChange={handleChange}
              options={toOptions(options.fungsi)}
              required
            />
            <ASelect
              id="pendanaan"
              name="pendanaan"
              label="Pendanaan (J)"
              value={form.pendanaan}
              onChange={handleChange}
              options={toOptions(options.pendanaan)}
              required
            />
            <div className="md:col-span-2 flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <AInput
                  id="urut"
                  name="urut"
                  icon={Hash}
                  label="No Urut (KKKK)"
                  placeholder="0001"
                  value={form.urut}
                  onChange={handleChange}
                  required
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={refreshUrut}
                loading={loadingUrut}
                className="mb-1"
              >
                <RefreshCw className="mr-1 h-4 w-4" />
                Ambil urut berikutnya
              </Button>
            </div>
          </div>
        )}

        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 dark:border-gray-600 dark:bg-gray-800">
          <div className="text-xs uppercase tracking-wide text-gray-500">
            Preview kode YPT
          </div>
          <div className="mt-1 break-all font-mono text-base font-semibold text-gray-900 dark:text-white">
            {built.kode || "—"}
          </div>
          {initialKode ? (
            <div className="mt-1 text-xs text-gray-500">
              Nilai form saat ini: {initialKode}
            </div>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="button" onClick={handleApply} disabled={!built.valid}>
            Terapkan ke form
          </Button>
        </div>
      </div>
    </Modal>
  );
}
