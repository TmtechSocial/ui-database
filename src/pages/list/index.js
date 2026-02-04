import Table from "@/components/elements/Table";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";
import Modal from "@/components/elements/Modal";
import {
  DatabaseIcon,
  PlusIcon,
  SearchIcon,
  RefreshCwIcon,
} from "lucide-react";

// Custom color scheme
const colors = {
  primary: "#FFFFFF", // Pure white
  secondary: "#F7F9FC", // Very light blue-gray
  accent: "#5C6AC4", // Indigo accent
  accentHover: "#4959B3", // Darker indigo for hover
  textPrimary: "#1A202C", // Very dark blue-gray
  textSecondary: "#4A5568", // Medium gray
  hover: "#EDF2F7", // Very light blue-gray for hover
  border: "#E2E8F0", // Light gray border
  iconBg: "#5C6AC4", // Icon background
  tooltipBg: "#2D3748", // Dark tooltip background
};

export default function Home() {
  const router = useRouter();
  const { database, table } = router.query;

  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [formData, setFormData] = useState({});
  const [confirmInput, setConfirmInput] = useState("");
  const [rowToDelete, setRowToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    if (table && database) {
      setLoading(true);
      axios
        .get("/api/list", {
          params: { database, table },
        })
        .then((response) => {
          const jsonData = JSON.stringify(response.data.data);

          const processedData = JSON.parse(jsonData).map((row) =>
            Object.fromEntries(
              Object.entries(row).map(([key, value]) => [
                key,
                processDataValue(value),
              ])
            )
          );

          setData(processedData);
          setFilteredData(processedData);
          setColumns(
            response.data.columns.map((column) => ({
              label: column,
              key: column,
            }))
          );

          // Initialize formData with empty values for each column except the first
          const initialFormData = response.data.columns
            .slice(1)
            .reduce((acc, column) => {
              acc[column] = "";
              return acc;
            }, {});

          setFormData(initialFormData);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setError("Terjadi kesalahan saat memuat data");
          setLoading(false);
        });
    }
  }, [database, table]);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredData(data);
    } else {
      const filtered = data.filter((row) => {
        return Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
      setFilteredData(filtered);
    }
  }, [searchTerm, data]);

  const handleDelete = (row) => {
    setRowToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (confirmInput === "CONFIRM") {
      const firstColumn = columns[0]?.key;
      const firstColumnValue = rowToDelete[firstColumn];

      axios
        .post("/api/delete", {
          database,
          table,
          column: firstColumn,
          value: firstColumnValue,
        })
        .then(() => {
          alert("Data berhasil dihapus");
          setShowModal(false);
          setFormData(
            columns.slice(1).reduce((acc, column) => {
              acc[column.key] = "";
              return acc;
            }, {})
          );
        })
        .catch((err) => {
          console.error(err);
          alert("Gagal menghapus data");
        });
      window.location.reload();
      setShowDeleteModal(false);
      setConfirmInput("");
    } else {
      alert("Ketikkan 'CONFIRM' untuk menghapus data");
    }
  };

  const handleDetail = (row) => {
    const firstColumn = columns[0]?.key;
    const firstColumnValue = row[firstColumn];

    router.push({
      pathname: "/detail",
      query: {
        database,
        table,
        column: firstColumn,
        value: firstColumnValue,
      },
    });
  };

  const handleInsert = () => {
    axios
      .post("/api/insert", {
        database,
        table,
        data: formData,
      })
      .then(() => {
        alert("Data berhasil ditambahkan");
        setShowModal(false);
        setFormData(
          columns.slice(1).reduce((acc, column) => {
            acc[column.key] = "";
            return acc;
          }, {})
        );
        window.location.reload();
      })
      .catch((err) => {
        console.error(err);
        alert("Gagal menambahkan data");
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-secondary">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-accent font-medium">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-secondary">
        <div className="bg-primary p-8 rounded-lg shadow-lg text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-textPrimary mb-2">Error</h2>
          <p className="text-textSecondary mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-accent text-primary rounded-md hover:bg-accentHover transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      <div className="w-full px-7">
        {/* Header */}
        <div className="bg-primary rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center">
                <div className="bg-accent p-2 rounded-lg mr-4">
                  <DatabaseIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-textPrimary">
                    {database} <span className="text-textSecondary">/</span>{" "}
                    <span className="text-accent">{table}</span>
                  </h1>
                  <p className="text-textSecondary text-sm mt-1">
                    {filteredData.length} records found
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent w-full sm:w-64"
                />
                <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-textSecondary" />
              </div>

              <button
                onClick={handleRefresh}
                className="px-4 py-2 border border-border bg-primary text-textPrimary rounded-md hover:bg-hover flex items-center justify-center"
              >
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Refresh
              </button>

              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-accent text-primary rounded-md hover:bg-accentHover transition-colors flex items-center justify-center"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Tambah Data
              </button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-primary rounded-lg shadow-md overflow-hidden text-accent">
          <Table
            data={filteredData}
            columns={columns}
            actions={[
              {
                label: "Detail",
                handler: handleDetail,
                color: "bg-amber-500 hover:bg-amber-600 text-white",
              },
              {
                label: "Hapus",
                handler: handleDelete,
                color: "bg-red-500 hover:bg-red-600 text-white",
              },
            ]}
          />

          {filteredData.length === 0 && (
            <div className="text-center py-16 bg-secondary">
              <p className="text-textSecondary">No data found</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Data Modal */}
      {showModal && (
        <Modal
          onClose={() => setShowModal(false)}
          title="Tambah Data"
          onSave={handleInsert}
          width="max-w-4xl" // Tambahkan prop untuk mengatur lebar modal
        >
          <form className="space-y-4">
            {/* Container untuk dua kolom */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kolom Kiri */}
              <div className="space-y-4">
                {columns
                  .slice(1, Math.ceil(columns.length / 2) + 1)
                  .map((column) => (
                    <div key={column.key}>
                      <label
                        htmlFor={column.key}
                        className="block text-sm font-medium text-textPrimary mb-1"
                      >
                        {column.label}
                      </label>
                      <input
                        type="text"
                        id={column.key}
                        name={column.key}
                        value={formData[column.key] || ""}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-accent focus:border-accent"
                        placeholder={`Enter ${column.label}...`}
                      />
                    </div>
                  ))}
              </div>

              {/* Kolom Kanan */}
              <div className="space-y-4">
                {columns
                  .slice(Math.ceil(columns.length / 2) + 1)
                  .map((column) => (
                    <div key={column.key}>
                      <label
                        htmlFor={column.key}
                        className="block text-sm font-medium text-textPrimary mb-1"
                      >
                        {column.label}
                      </label>
                      <input
                        type="text"
                        id={column.key}
                        name={column.key}
                        value={formData[column.key] || ""}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-accent focus:border-accent"
                        placeholder={`Enter ${column.label}...`}
                      />
                    </div>
                  ))}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          onClose={() => setShowDeleteModal(false)}
          title="Konfirmasi Hapus Data"
          onSave={confirmDelete}
        >
          <div className="space-y-4">
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-500"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">
                    Tindakan ini tidak dapat dibatalkan. Data ini akan dihapus
                    secara permanen.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-textPrimary">
              Ketik "<span className="font-bold">CONFIRM</span>" untuk menghapus
              data:
            </p>
            <input
              type="text"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
              placeholder="CONFIRM"
            />
          </div>
        </Modal>
      )}
    </div>
  );
}

const processDataValue = (value) => {
  if (typeof value === "object" || typeof value === "function") {
    return JSON.stringify(value);
  }
  return value;
};
