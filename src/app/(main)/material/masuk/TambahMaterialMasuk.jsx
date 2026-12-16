"use client";

import { useState, useEffect, useCallback } from "react";
import AInput from "@/components/AInput";
import ADatePicker from "@/components/ADatePicker";
import ASearchableSelect from "@/components/ASearchableSelect";
import DialogInfo from "@/components/DialogInfo";
import Button from "@/components/Button";
import { Package, Truck } from "lucide-react";
import { useData } from "@/app/context/DataContext";
import dayjs from "dayjs";

const normalizeValue = (value) => (value == null ? "" : String(value));

const initialFormState = () => ({
  material_id: "",
  tgl_masuk: dayjs().format("YYYY-MM-DD"),
  jumlah_masuk: "",
  sumber: "",
  keterangan: "",
});

export default function TambahMaterialMasuk({
  onClose = null,
  onSuccess = null,
  postMaterialMasuk,
  editingMaterialMasuk = null,
  isEditMode = false,
}) {
  const { materialKeluarFilter, getMaterialKeluarFilter, MaterialKeluarFilter } = useData();

  const [formData, setFormData] = useState(initialFormState);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dialogInfo, setDialogInfo] = useState({
    show: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    getMaterialKeluarFilter();
  }, [getMaterialKeluarFilter]);

  useEffect(() => {
    if (isEditMode && editingMaterialMasuk) {
      setFormData({
        material_id: normalizeValue(editingMaterialMasuk.material_id),
        tgl_masuk: editingMaterialMasuk.tgl_masuk
          ? dayjs(editingMaterialMasuk.tgl_masuk).format("YYYY-MM-DD")
          : "",
        jumlah_masuk: normalizeValue(editingMaterialMasuk.jumlah_masuk),
        sumber: normalizeValue(editingMaterialMasuk.sumber),
        keterangan: normalizeValue(editingMaterialMasuk.keterangan),
      });
      setSelectedMaterial({
        id: editingMaterialMasuk.material_id,
        nama_material: editingMaterialMasuk.nama_material,
        satuan: editingMaterialMasuk.satuan,
        stok_sekarang: editingMaterialMasuk.stok_sekarang,
      });
    }
  }, [isEditMode, editingMaterialMasuk]);

  const clearFieldError = useCallback((name) => {
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  }, []);

  const handleInputChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      clearFieldError(name);
    },
    [clearFieldError]
  );

  const handleMaterialSelect = useCallback(
    (item) => {
      setSelectedMaterial(item);
      setFormData((prev) => ({ ...prev, material_id: normalizeValue(item?.id) }));
      clearFieldError("material_id");
    },
    [clearFieldError]
  );

  // ASearchableSelect mengirim teks ketikan lewat onChange; material baru sah setelah dipilih dari daftar
  const materialTerpilih =
    selectedMaterial && normalizeValue(selectedMaterial.id) === normalizeValue(formData.material_id);

  const validateForm = () => {
    const newErrors = {};

    if (!materialTerpilih) {
      newErrors.material_id = "Pilih material dari daftar";
    }
    if (!formData.tgl_masuk) {
      newErrors.tgl_masuk = "Tanggal masuk wajib diisi";
    }
    const jumlah = Number(formData.jumlah_masuk);
    if (!formData.jumlah_masuk) {
      newErrors.jumlah_masuk = "Jumlah masuk wajib diisi";
    } else if (!Number.isInteger(jumlah) || jumlah <= 0) {
      newErrors.jumlah_masuk = "Jumlah masuk harus bilangan bulat lebih dari 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = {
        material_id: normalizeValue(formData.material_id),
        tgl_masuk: normalizeValue(formData.tgl_masuk),
        jumlah_masuk: normalizeValue(formData.jumlah_masuk),
        sumber: formData.sumber.trim(),
        keterangan: formData.keterangan.trim(),
      };

      await postMaterialMasuk(submitData);

      if (onSuccess) onSuccess(submitData);
    } catch (error) {
      setDialogInfo({
        show: true,
        title: "Error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Terjadi kesalahan saat menyimpan data",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <ASearchableSelect
            id="material_id"
            name="material_id"
            label="MATERIAL"
            placeholder="Cari material..."
            value={formData.material_id}
            onChange={handleInputChange}
            onSelect={handleMaterialSelect}
            error={showErrors ? errors.material_id : ""}
            required
            options={materialKeluarFilter || []}
            searchFunction={MaterialKeluarFilter}
            displayKey="nama_material"
            valueKey="id"
            searchKey="nama_material"
            minSearchLength={2}
            noResultsText="Material tidak ditemukan. Tambahkan dulu di menu Data Material."
          />
          {materialTerpilih && selectedMaterial.stok_sekarang != null && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Stok gudang saat ini: {selectedMaterial.stok_sekarang} {selectedMaterial.satuan || ""}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ADatePicker
            id="tgl_masuk"
            name="tgl_masuk"
            label="TANGGAL MASUK"
            placeholder="Pilih tanggal masuk"
            value={formData.tgl_masuk}
            onChange={handleInputChange}
            error={showErrors ? errors.tgl_masuk : ""}
            required
          />

          <AInput
            id="jumlah_masuk"
            icon={Package}
            name="jumlah_masuk"
            label="JUMLAH MASUK"
            placeholder="Masukkan jumlah yang datang"
            type="number"
            min="1"
            step="1"
            value={formData.jumlah_masuk}
            onChange={handleInputChange}
            error={showErrors ? errors.jumlah_masuk : ""}
            required
          />
        </div>

        <AInput
          id="sumber"
          icon={Truck}
          name="sumber"
          label="SUMBER"
          placeholder="Toko / pemasok / asal material"
          value={formData.sumber}
          onChange={handleInputChange}
        />

        <AInput
          id="keterangan"
          name="keterangan"
          label="KETERANGAN"
          placeholder="Catatan tambahan, mis. nomor nota"
          value={formData.keterangan}
          onChange={handleInputChange}
          multiline
          rows={2}
        />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting} disabled={isSubmitting}>
            {isEditMode ? "Update Material Masuk" : "Simpan Material Masuk"}
          </Button>
        </div>
      </form>

      <DialogInfo
        show={dialogInfo.show}
        onClose={() => setDialogInfo((prev) => ({ ...prev, show: false }))}
        title={dialogInfo.title}
        message={dialogInfo.message}
        type={dialogInfo.type}
        size="sm"
      />
    </div>
  );
}
