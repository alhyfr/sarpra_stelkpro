"use client";
import { useState, useEffect } from "react";
import AInput from "@/components/AInput";
import ASelect from "@/components/ASelect";
import Button from "@/components/Button";
import { Tag, NotepadText } from "lucide-react";
import { YPT_JENIS } from "@/app/utils/yptKode";

const STATUS_OPTIONS = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

export default function TambahYpt({
  onClose = null,
  onSuccess = null,
  postYpt = null,
  editingItem = null,
  isEditMode = false,
  defaultJenis = "kategori",
}) {
  const [formData, setFormData] = useState({
    jenis: defaultJenis || "kategori",
    kode: "",
    nama: "",
    ket: "",
    status: "on",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    if (isEditMode && editingItem) {
      setFormData({
        jenis: editingItem.jenis || defaultJenis || "kategori",
        kode: editingItem.kode || "",
        nama: editingItem.nama || "",
        ket: editingItem.ket || "",
        status: editingItem.status || "on",
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        jenis: defaultJenis || prev.jenis || "kategori",
      }));
    }
  }, [isEditMode, editingItem, defaultJenis]);

  const jenisMeta = YPT_JENIS.find((j) => j.value === formData.jenis);
  const kodeHint = jenisMeta
    ? `Panjang kode: ${jenisMeta.length} karakter`
    : "";

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (showErrors && errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.jenis) newErrors.jenis = "Jenis wajib dipilih";
    if (!formData.kode?.trim()) newErrors.kode = "Kode wajib diisi";
    if (!formData.nama?.trim()) newErrors.nama = "Nama wajib diisi";
    if (!formData.status) newErrors.status = "Status wajib dipilih";
    if (
      jenisMeta &&
      formData.kode?.trim() &&
      formData.kode.trim().length !== jenisMeta.length
    ) {
      newErrors.kode = `Kode harus ${jenisMeta.length} karakter`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});
    setShowErrors(false);

    try {
      const submitData = {
        jenis: formData.jenis,
        kode: formData.kode.trim(),
        nama: formData.nama.trim(),
        ket: formData.ket?.trim() || "",
        status: formData.status,
      };
      if (!postYpt) throw new Error("postYpt function not provided");
      await postYpt(submitData);
      if (onSuccess) onSuccess(submitData);
      if (onClose) onClose();
    } catch (error) {
      console.error("Error saving YPT master:", error);
      if (error.field) {
        setErrors((prev) => ({ ...prev, [error.field]: error.message }));
        setShowErrors(true);
      } else {
        alert(error.message || "Gagal menyimpan data");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ASelect
        id="jenis"
        name="jenis"
        label="Jenis Segmen"
        value={formData.jenis}
        onChange={handleInputChange}
        options={YPT_JENIS.map((j) => ({
          value: j.value,
          label: `${j.label} (${j.length})`,
        }))}
        required
        error={showErrors ? errors.jenis : ""}
        disabled={isEditMode}
      />
      <AInput
        id="kode"
        name="kode"
        icon={Tag}
        label="Kode"
        placeholder="Kode segmen"
        value={formData.kode}
        onChange={handleInputChange}
        required
        helperText={kodeHint}
        error={showErrors ? errors.kode : ""}
      />
      <AInput
        id="nama"
        name="nama"
        icon={NotepadText}
        label="Nama"
        placeholder="Nama / deskripsi"
        value={formData.nama}
        onChange={handleInputChange}
        required
        error={showErrors ? errors.nama : ""}
      />
      <AInput
        id="ket"
        name="ket"
        icon={NotepadText}
        label="Keterangan"
        placeholder="Opsional"
        value={formData.ket}
        onChange={handleInputChange}
      />
      <ASelect
        id="status"
        name="status"
        label="Status"
        value={formData.status}
        onChange={handleInputChange}
        options={STATUS_OPTIONS}
        required
        error={showErrors ? errors.status : ""}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" loading={loading}>
          {isEditMode ? "Update" : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
