import Table from "@/components/elements/Table";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeftIcon, SaveIcon, DatabaseIcon, RefreshCwIcon } from "lucide-react";
export default function Detail() {
  const router = useRouter();
  const { database, table, column, value } = router.query;

  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editData, setEditData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (table && database && column && value) {
      setLoading(true);
      axios
        .get("/api/detail", {
          params: { database, table, column, value },
        })
        .then((response) => {
          const jsonData = JSON.stringify(response.data.data);

          // Process data to handle JSON values or functions
          const processedData = JSON.parse(jsonData).map((row) =>
            Object.fromEntries(
              Object.entries(row).map(([key, value]) => [
                key,
                processDataValue(value),
              ])
            )
          );

          setData(processedData);
          setColumns(
            response.data.columns.map((column) => ({
              label: column,
              key: column,
            }))
          );

          // Initialize editData with the first row's data
          if (processedData.length > 0) {
            setEditData(processedData[0]);
          }

          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setError("Terjadi kesalahan saat memuat data");
          setLoading(false);
        });
    }
  }, [database, table, column, value]);

  const handleUpdate = () => {
    if (!editData) return;
    
    setIsSaving(true);
    
    // Create object with updated data (excluding the primary key column)
    const updatedData = {};
    columns.forEach((col, index) => {
      if (index === 0) return; // Skip the first column (primary key)
      updatedData[col.key] = editData[col.key];
    });

    axios
      .post("/api/update", { 
        database, 
        table, 
        column, 
        value, 
        updatedData 
      })
      .then((response) => {
        setSaveSuccess(true);
        setTimeout(() => {
          router.push({
            pathname: '/list',
            query: { database, table }
          });
        }, 1500);
      })
      .catch((error) => {
        console.error("Error updating data:", error);
        alert("Terjadi kesalahan saat memperbarui data");
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const handleChange = (e, key) => {
    const { value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleBack = () => {
    router.push({
      pathname: '/list',
      query: { database, table }
    });
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-accent font-medium">Memuat data...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-7">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center">
                <button 
                  onClick={handleBack}
                  className="mr-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
                </button>
                <div className="bg-indigo-100 p-2 rounded-lg mr-4">
                  <DatabaseIcon className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">
                    Edit Record <span className="text-gray-400">/</span> <span className="text-accent">{table}</span>
                  </h1>
                  <p className="text-gray-500 text-sm mt-1">
                    {column}: {value}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-md hover:bg-gray-50 flex items-center justify-center"
              >
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Reset
              </button>
              
              <button
                onClick={handleUpdate}
                disabled={isSaving || saveSuccess}
                className={`px-6 py-2 rounded-md flex items-center justify-center transition-colors ${
                  saveSuccess
                    ? "bg-green-500 text-white"
                    : "bg-accent text-white hover:bg-indigo-700"
                } ${isSaving ? "opacity-75 cursor-not-allowed" : ""}`}
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : saveSuccess ? (
                  <>
                    <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Saved!
                  </>
                ) : (
                  <>
                    <SaveIcon className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        {editData && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {columns.map((column, index) => (
                  <div key={column.key} className={index === 0 ? "md:col-span-2" : ""}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {column.label}
                    </label>
                    {index === 0 ? (
                      <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-700">
                        {editData[column.key]}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={editData[column.key] || ""}
                        onChange={(e) => handleChange(e, column.key)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const processDataValue = (value) => {
  if (typeof value === "object" || typeof value === "function") {
    return JSON.stringify(value);
  }
  return value;
};