"use client";
import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import DeleteModal from "@/components/Delete";
import DialogInfo from "@/components/DialogInfo";
import ExportModal from "@/components/ExportModal";
import { Edit, Trash2 } from "lucide-react";
import dayjs from "dayjs";
import api from "@/app/utils/Api";
import useServerListFetch from "@/hooks/useServerListFetch";
import TambahMaterialMasuk from "./TambahMaterialMasuk";

export default function DataMaterialMasuk() {
  const { fetchList } = useServerListFetch();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const [filters, setFilters] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [errorInfo, setErrorInfo] = useState("");

  const columns = [
    {
      key: "tgl_masuk",
      title: "Tanggal Masuk",
      sortable: true,
      filterable: true,
      type: "dateRange",
      render: (value) => (value ? dayjs(value).format("DD-MM-YYYY") : "-"),
      filterOptions: [
        {
          value: "last3Months",
          label: "3 Bulan Terakhir",
          getValue: () =>
            `${dayjs().subtract(3, "month").startOf("month").format("YYYY-MM-DD")},${dayjs().format("YYYY-MM-DD")}`,
        },
        { value: "custom", label: "Custom Range" },
      ],
    },
    {
      key: "nama_material",
      title: "Nama Material",
      sortable: true,
      searchable: true,
    },
    {
      key: "jumlah_masuk",
      title: "Jumlah Masuk",
      sortable: true,
      render: (value, item) => `${value ?? 0} ${item.satuan || ""}`.trim(),
    },
    {
      key: "sumber",
      title: "Sumber",
      sortable: true,
      searchable: true,
      render: (value) => value || "-",
    },
    {
      key: "keterangan",
      title: "Keterangan",
      searchable: true,
      render: (value) => value || "-",
    },
    {
      key: "petugas",
      title: "Petugas",
      render: (value) => value || "-",
    },
    {
      key: "actions",
      title: "Actions",
      sortable: false,
      searchable: false,
      filterable: false,
      type: "actions",
      actions: [
        { icon: Edit, title: "Edit", onClick: (item) => handleEdit(item) },
        { icon: Trash2, title: "Delete", onClick: (item) => handleDelete(item) },
      ],
    },
  ];

  const getMaterialMasuk = async (params = {}, showLoading = true) => {
    await fetchList({
      endpoint: "/sp/material-ins",
      page: params.page || currentPage,
      per_page: params.per_page || itemsPerPage,
      search: params.search !== undefined ? params.search : searchTerm,
      filters: params.filters || filters,
      showLoading,
      setLoading,
      onSuccess: (payload) => {
        setData(payload.data);
        setTotal(payload.total);
        setCurrentPage(payload.page);
        setItemsPerPage(payload.per_page);
      },
      onError: (error) => {
        console.error("Error fetching list:", error);
        setData([]);
        setTotal(0);
      },
    });
  };

  const postMaterialMasuk = async (form) => {
    if (editingItem?.id) {
      await api.put(`/sp/material-ins/${editingItem.id}`, form);
    } else {
      await api.post("/sp/material-ins", form);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    setShowAddModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
    setEditingItem(null);
  };

  const handleAddSuccess = () => {
    getMaterialMasuk();
    handleCloseAddModal();
  };

  const handleDelete = (item) => {
    setDeletingItem(item);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setDeletingItem(null);
    setDeleteLoading(false);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/sp/material-ins/${deletingItem.id}`);
      getMaterialMasuk();
    } catch (error) {
      setErrorInfo(error.response?.data?.message || "Gagal menghapus data material masuk");
    } finally {
      handleCloseDeleteModal();
    }
  };

  const handleDataChange = (params) => {
    if (params.page !== undefined) setCurrentPage(params.page);
    if (params.per_page !== undefined) setItemsPerPage(params.per_page);
    if (params.search !== undefined) setSearchTerm(params.search);
    if (params.filters !== undefined) setFilters(params.filters);
    if (params.sortField !== undefined) setSortField(params.sortField);
    if (params.sortDirection !== undefined) setSortDirection(params.sortDirection);
    getMaterialMasuk(params);
  };

  useEffect(() => {
    getMaterialMasuk();
  }, []);

  return (
    <div>
      <DataTable
        data={data}
        total={total}
        loading={loading}
        columns={columns}
        searchable={true}
        filterable={true}
        sortable={true}
        selectable={false}
        onAdd={handleAdd}
        onExport={() => setShowExportModal(true)}
        pagination={true}
        itemsPerPageOptions={[5, 10, 25, 50]}
        defaultItemsPerPage={10}
        title="Material Masuk"
        subtitle="Catat material yang datang. Stok gudang bertambah otomatis."
        serverSide={true}
        onDataChange={handleDataChange}
        currentPage={currentPage}
        currentItemsPerPage={itemsPerPage}
        currentSearch={searchTerm}
        currentFilters={filters}
        currentSortField={sortField}
        currentSortDirection={sortDirection}
      />
      <DeleteModal
        show={showDeleteModal}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Hapus Material Masuk"
        message={`Hapus catatan masuk "${deletingItem?.nama_material}" sejumlah ${deletingItem?.jumlah_masuk} ${deletingItem?.satuan || ""}? Stok gudang akan berkurang sejumlah itu.`}
        loading={deleteLoading}
        size="sm"
      />
      {showAddModal && (
        <Modal
          show={showAddModal}
          onClose={handleCloseAddModal}
          title={editingItem ? "Edit Material Masuk" : "Tambah Material Masuk"}
          size="lg"
          closeOnOverlayClick={false}
        >
          <TambahMaterialMasuk
            onClose={handleCloseAddModal}
            onSuccess={handleAddSuccess}
            postMaterialMasuk={postMaterialMasuk}
            editingMaterialMasuk={editingItem}
            isEditMode={!!editingItem}
          />
        </Modal>
      )}
      <ExportModal
        show={showExportModal}
        onClose={() => setShowExportModal(false)}
        data={data}
        columns={columns}
        filename="material-masuk"
        title="Export Material Masuk"
      />
      <DialogInfo
        show={!!errorInfo}
        onClose={() => setErrorInfo("")}
        title="Error"
        message={errorInfo}
        type="error"
        size="sm"
      />
    </div>
  );
}
