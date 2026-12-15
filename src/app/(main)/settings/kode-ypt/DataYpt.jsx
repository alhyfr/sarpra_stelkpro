"use client";
import { useState, useEffect } from "react";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import DeleteModal from "@/components/Delete";
import ExportModal from "@/components/ExportModal";
import { Edit, Trash2, Upload } from "lucide-react";
import api from "@/app/utils/Api";
import TambahYpt from "./TambahYpt";
import ImportYptModal from "./ImportYptModal";
import useServerListFetch from "@/hooks/useServerListFetch";
import { YPT_JENIS } from "@/app/utils/yptKode";

export default function DataYpt() {
  const { fetchList, clearListCache } = useServerListFetch();
  const [activeJenis, setActiveJenis] = useState("kategori");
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
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [bulkDeleteIds, setBulkDeleteIds] = useState([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const jenisLabel =
    YPT_JENIS.find((j) => j.value === activeJenis)?.label || activeJenis;

  const columns = [
    {
      key: "index",
      title: "No",
      type: "index",
      searchable: false,
      filterable: false,
      sortable: false,
    },
    { key: "kode", title: "Kode", searchable: true, filterable: true, sortable: true },
    { key: "nama", title: "Nama", searchable: true, filterable: true, sortable: true },
    { key: "status", title: "Status", searchable: true, filterable: true, sortable: true },
    {
      key: "actions",
      title: "Actions",
      type: "actions",
      sortable: false,
      actions: [
        { icon: Edit, title: "Edit", onClick: (item) => handleEdit(item) },
        { icon: Trash2, title: "Delete", onClick: (item) => handleDelete(item) },
      ],
    },
  ];

  const getList = async (params = {}, showLoading = true, force = false) => {
    const jenis = params.jenis || activeJenis;
    await fetchList({
      endpoint: "/sp/ypt-master",
      page: params.page || currentPage,
      per_page: params.per_page || itemsPerPage,
      search: params.search !== undefined ? params.search : searchTerm,
      filters: {
        ...(params.filters || filters),
        jenis,
      },
      showLoading,
      force,
      setLoading,
      onSuccess: (payload) => {
        setData(payload.data);
        setTotal(payload.total);
        setCurrentPage(payload.page);
        setItemsPerPage(payload.per_page);
      },
      onError: (error) => {
        console.error("Error fetching YPT master:", error);
        setData([]);
        setTotal(0);
      },
    });
  };

  const postYpt = async (form) => {
    try {
      let response;
      if (editingItem && editingItem.id) {
        response = await api.put(`/sp/ypt-master/${editingItem.id}`, form);
      } else {
        response = await api.post("/sp/ypt-master", form);
      }
      if (response.data.status === "success") {
        setShowAddModal(false);
        setEditingItem(null);
        setIsEditMode(false);
        return response.data;
      }
      throw new Error(response.data.message || "Gagal menyimpan");
    } catch (error) {
      console.error("Error saving YPT master:", error);
      if (error.response?.data?.message) {
        const fieldError = new Error(error.response.data.message);
        if (error.response.data.field) fieldError.field = error.response.data.field;
        throw fieldError;
      }
      throw error.message ? error : new Error("Terjadi kesalahan saat menyimpan data");
    }
  };

  const handleDelete = (item) => {
    setDeletingItem(item);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/sp/ypt-master/${deletingItem.id}`);
      clearListCache();
      await getList({}, false, true);
      setShowDeleteModal(false);
      setDeletingItem(null);
    } catch (error) {
      console.error("Error deleting YPT master:", error);
      alert(error.response?.data?.message || "Gagal menghapus data");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleBulkDelete = (selectedIds) => {
    setBulkDeleteIds(selectedIds);
    setShowBulkDeleteModal(true);
  };

  const handleConfirmBulkDelete = async () => {
    if (bulkDeleteIds.length === 0) return;
    setBulkDeleteLoading(true);
    try {
      await Promise.all(bulkDeleteIds.map((id) => api.delete(`/sp/ypt-master/${id}`)));
      clearListCache();
      await getList({}, false, true);
      setShowBulkDeleteModal(false);
      setBulkDeleteIds([]);
    } catch (error) {
      console.error("Error bulk deleting YPT master:", error);
      alert(error.response?.data?.message || "Gagal menghapus data");
    } finally {
      setBulkDeleteLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    setIsEditMode(false);
    setShowAddModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsEditMode(true);
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
    setEditingItem(null);
    setIsEditMode(false);
  };

  const handleAddSuccess = () => {
    clearListCache();
    getList({}, false, true);
    setShowAddModal(false);
    setEditingItem(null);
    setIsEditMode(false);
  };

  const handleDataChange = (params) => {
    if (params.page !== undefined) setCurrentPage(params.page);
    if (params.per_page !== undefined) setItemsPerPage(params.per_page);
    if (params.search !== undefined) setSearchTerm(params.search);
    if (params.filters !== undefined) setFilters(params.filters);
    if (params.sortField !== undefined) setSortField(params.sortField);
    if (params.sortDirection !== undefined) setSortDirection(params.sortDirection);
    getList(params);
  };

  const handleJenisChange = (jenis) => {
    setActiveJenis(jenis);
    setCurrentPage(1);
    setSearchTerm("");
    clearListCache();
    getList({ page: 1, search: "", jenis }, true, true);
  };

  useEffect(() => {
    getList({ jenis: activeJenis }, true, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {YPT_JENIS.map((j) => (
            <button
              key={j.value}
              type="button"
              onClick={() => handleJenisChange(j.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                activeJenis === j.value
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {j.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowImportModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Upload className="h-4 w-4" />
          Import Excel
        </button>
      </div>

      <DataTable
        data={data}
        total={total}
        loading={loading}
        columns={columns}
        searchable={true}
        filterable={true}
        sortable={true}
        selectable={true}
        onAdd={handleAdd}
        onExport={() => setShowExportModal(true)}
        onBulkDelete={handleBulkDelete}
        pagination={true}
        itemsPerPageOptions={[5, 10, 25, 50]}
        defaultItemsPerPage={10}
        title={`Master Kode YPT — ${jenisLabel}`}
        subtitle="Kelola segmen penomoran aset YPT Group. Production: isi via Import Excel."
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
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingItem(null);
          setDeleteLoading(false);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Master YPT"
        message={`Hapus "${deletingItem?.nama}" (${deletingItem?.kode})?`}
        loading={deleteLoading}
        size="sm"
      />

      <DeleteModal
        show={showBulkDeleteModal}
        onClose={() => {
          setShowBulkDeleteModal(false);
          setBulkDeleteIds([]);
        }}
        onConfirm={handleConfirmBulkDelete}
        title="Hapus Multiple Master YPT"
        message={`Hapus ${bulkDeleteIds.length} data?`}
        loading={bulkDeleteLoading}
        size="sm"
      />

      {showAddModal && (
        <Modal
          show={showAddModal}
          onClose={handleCloseAddModal}
          title={isEditMode ? "Edit Master YPT" : "Tambah Master YPT"}
          width="640px"
          closeOnOverlayClick={false}
        >
          <TambahYpt
            onClose={handleCloseAddModal}
            onSuccess={handleAddSuccess}
            postYpt={postYpt}
            editingItem={editingItem}
            isEditMode={isEditMode}
            defaultJenis={activeJenis}
          />
        </Modal>
      )}

      <ExportModal
        show={showExportModal}
        onClose={() => setShowExportModal(false)}
        data={data}
        columns={columns}
        filename={`master-kode-ypt-${activeJenis}`}
        title={`Export Master YPT — ${jenisLabel}`}
      />

      <ImportYptModal
        show={showImportModal}
        jenis={activeJenis}
        onClose={() => setShowImportModal(false)}
        onSuccess={() => {
          clearListCache();
          getList({ page: 1, jenis: activeJenis }, false, true);
        }}
      />
    </div>
  );
}
