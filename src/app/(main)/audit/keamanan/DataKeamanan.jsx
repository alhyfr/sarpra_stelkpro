'use client'
import { useState, useEffect } from "react";
import DataTable from "@/components/DataTable";
import DeleteModal from "@/components/Delete";
import ExportModal from "@/components/ExportModal";
import { Trash2 } from "lucide-react";
import api from "@/app/utils/Api";
import dayjs from "dayjs";
import useServerListFetch from '@/hooks/useServerListFetch'
export default function DataKeamanan() {
  const { fetchList, clearListCache } = useServerListFetch()
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("");
    const [sortDirection, setSortDirection] = useState("asc");
    const [filters, setFilters] = useState({});
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingAudit, setDeletingAudit] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
    const [bulkDeleteIds, setBulkDeleteIds] = useState([]);
    const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const columns = [
        {
            key: "tgl",
            title: "Tanggal Mulai",
            searchable: true,
            filterable: true,
            type: "dateRange",
            format: "DD-MM-YYYY",
            render: (value) => dayjs(value).format("DD-MM-YYYY"),
            filterOptions: [
                {
                    value: "last3Months",
                    label: "3 Bulan Terakhir",
                    getValue: () => {
                        const threeMonthsAgo = dayjs()
                            .subtract(3, "month")
                            .startOf("month")
                            .format("YYYY-MM-DD");
                        const today = dayjs().format("YYYY-MM-DD");
                        return `${threeMonthsAgo},${today}`;
                    },
                },
                {
                    value: "custom",
                    label: "Custom Range",
                    isCustomRange: true,
                },
            ],
        },
        {
            key: "nip",
            title: "NIP",
            searchable: true,
            filterable: true,
        },
        {
            key: "gupeg",
            title: "Nama",
            searchable: true,
            filterable: true,
        },
        {
            key: "lokasi",
            title: "lokasi",
            searchable: true,
            filterable: true,
        },
        {
            key: "jenis_perangkat",
            title: "Perangkat",
            searchable: true,
            filterable: true,
        },
        {
            key: "petugas",
            title: "Auditor",
             sortable: true,
            searchable: true,
            filterable: true,
            // wrap: true,
            // minWidth: "400px",
        },
        {
            key: "auto_lock",
            title: "Auto-lock",
            searchable: true,
            filterable: true,
        },
        {
            key: "akun_login",
            title: "Akun Login",
            searchable: true,
            filterable: true,
        },
        {
            key: "disk_enkripsi",
            title: "Disk Enkripsi",
            searchable: true,
            filterable: true,
        },
        {
            key: "kontrol_usb",
            title: "Kontrol USB",
            searchable: true,
            filterable: true,
        },
        {
            key: "soft_ilegal",
            title: "Soft. Ilegal",
            searchable: true,
            filterable: true,
        },
        {
            key: "status_keamanan",
            title: "Status Keamanan",
            searchable: true,
            filterable: true,
        },
        {
            key: "status_pemeriksaan",
            title: "Status Pemeriksaan",
            searchable: true,
            filterable: true,
            render: (value) => {
                const labelMap = {
                    proses: "Proses",
                    menunggu_perbaikan: "Menunggu perbaikan",
                    selesai: "Selesai",
                };
                return labelMap[value] || value || "-";
            },
        },
        {
            key: "hasil",
            title: "Catatan",
            searchable: true,
            filterable: true,
            wrap: true,
            maxWidth: "300px",
        },
        {
            key: "actions",
            title: "Actions",
            type: "actions",
            sortable: false,
            actions: [
                {
                    icon: Trash2,
                    title: "Delete",
                    onClick: (item) => handleDelete(item),
                },
            ],
        }

    ]
    const getAudits = async (params = {}, showLoading = true) => {
    await fetchList({
      endpoint: "/sp/hasil-audit-keamanan",
      page: params.page || currentPage,
      per_page: params.per_page || itemsPerPage,
      search: params.search !== undefined ? params.search : searchTerm,
      filters: params.filters || filters,
      showLoading,
      setLoading,
      onSuccess: (payload) => {
        setData(payload.data)
        setTotal(payload.total)
        setCurrentPage(payload.page)
        setItemsPerPage(payload.per_page)
      },
      onError: (error) => {
        console.error("Error fetching list:", error)
        setData([])
        setTotal(0)
      },
    })
  }
    const handleDelete = (item) => {
        setDeletingAudit(item);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        if (!deletingAudit) return;

        setDeleteLoading(true);
        try {
            await api.delete(`/sp/hasil-audit-keamanan/${deletingAudit.id}`); // Fix: gunakan id dari object
            // Refresh data after delete
            getAudits(); // Fix: nama function yang benar
            setShowDeleteModal(false);
            setDeletingAudit(null); // Fix: nama variable yang benar
        } catch (error) {
            console.error("Error deleting event:", error); // Fix: pesan error
        } finally {
            setDeleteLoading(false);
        }
    };
    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false);
        setDeletingAudit(null);
        setDeleteLoading(false);
    };
    const handleBulkDelete = (selectedIds) => {
        setBulkDeleteIds(selectedIds);
        setShowBulkDeleteModal(true);
    };
    const handleConfirmBulkDelete = async () => {
        if (bulkDeleteIds.length === 0) return;

        setBulkDeleteLoading(true);
        try {
            // Delete multiple users
            const deletePromises = bulkDeleteIds.map((id) =>
                api.delete(`/sp/hasil-audit-keamanan/${id}`)
            ); // 🔧 GANTI: endpoint delete
            await Promise.all(deletePromises);
            getAudits();
            setShowBulkDeleteModal(false);
            setBulkDeleteIds([]);
        } catch (error) {
            console.error("Error bulk deleting  :", error);
        } finally {
            setBulkDeleteLoading(false);
        }
    };
    const handleCloseAddModal = () => {
        setShowAddModal(false);
    };
    const handleExport = () => {
        setShowExportModal(true);
    };
    const handleDataChange = (params) => {
        // Update state berdasarkan perubahan dari DataTable
        if (params.page !== undefined) {
            setCurrentPage(params.page);
        }
        if (params.per_page !== undefined) {
            setItemsPerPage(params.per_page);
        }
        if (params.search !== undefined) {
            setSearchTerm(params.search);
        }
        if (params.filters !== undefined) {
            setFilters(params.filters);
        }
        if (params.sortField !== undefined) {
            setSortField(params.sortField);
        }
        if (params.sortDirection !== undefined) {
            setSortDirection(params.sortDirection);
        }
        // Fetch data dengan params baru
        getAudits(params);
    };
    useEffect(() => {
        getAudits();
    }, []);
    return (
        <div>
            <DataTable
                // Data & Loading
                data={data}
                total={total}
                loading={loading}
                // Columns Configuration
                columns={columns}
                // Search & Filter
                searchable={true}
                filterable={true}
                sortable={true}
                // Selection & Actions
                selectable={true}
                onExport={handleExport}
                onBulkDelete={handleBulkDelete}
                // Pagination
                pagination={true}
                itemsPerPageOptions={[5, 10, 25, 50]}
                defaultItemsPerPage={10}
                // Title
                title="Data Audit Keamanan"
                subtitle="Kelola data audit keamanan perangkat"
                // Server-side Mode (PENTING!)
                serverSide={true}
                onDataChange={handleDataChange} // ⚡ INI YANG PENTING - menghubungkan search/filter dengan API
                // Controlled State (sync dengan parent)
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
                title="Hapus Audit"
                message={`Apakah Anda yakin ingin menghapus audit "${deletingAudit?.gupeg}"?`}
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
                title="Hapus Multiple Audit"
                message={`Apakah Anda yakin ingin menghapus ${bulkDeleteIds.length} audit?`}
                loading={bulkDeleteLoading}
                size="sm"
            />
            <ExportModal
                show={showExportModal}
                onClose={() => setShowExportModal(false)}
                data={data}
                columns={columns}
                filename="data-audit-keamanan"
                title="Export Data Audit Keamanan"
            />
        </div>
    )
}