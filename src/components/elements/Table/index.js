import React, { useState } from "react";

const Table = ({ data, columns, actions, status }) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [tableData, setTableData] = useState(data);
  const rowsPerPage = 10;

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const sortedData = [...tableData].sort((a, b) => {
    if (!sortColumn) return 0;
    if (a[sortColumn] < b[sortColumn]) return sortDirection === "asc" ? -1 : 1;
    if (a[sortColumn] > b[sortColumn]) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedData = sortedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const totalPages = Math.ceil(tableData.length / rowsPerPage);

  const truncateText = (text, length = 50) => {
    if (typeof text === "string" && text.length > length) {
      return text.slice(0, length) + "...";
    }
    return text;
  };

  const handleInputChange = (e, rowIndex, column) => {
    const newData = [...tableData];
    newData[rowIndex][column] = e.target.value;
    setTableData(newData);
  };

  return (
    <div className="bg-primary shadow-md rounded-lg overflow-hidden">
      {/* Wrapper untuk scroll horizontal */}
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-accent">
            <tr className="text-primary uppercase text-sm leading-normal">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="py-4 px-6 text-left cursor-pointer hover:bg-accentHover transition-colors duration-200 whitespace-nowrap"
                  onClick={() => handleSort(col.key)}
                >
                  <div className="flex items-center">
                    {col.label}
                    {sortColumn === col.key && (
                      <span className="ml-2">
                        {sortDirection === "asc" ? "▲" : "▼"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {actions && (
                <th className="py-4 px-6 text-left whitespace-nowrap">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="text-textPrimary text-sm">
            {paginatedData.map((row, idx) => (
              <tr
                key={idx}
                className={`border-b border-border hover:bg-hover transition-colors duration-200 ${
                  idx % 2 === 0 ? "bg-primary" : "bg-secondary"
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="py-4 px-6 whitespace-nowrap">
                    {status === "active" ? (
                      <input
                        type="text"
                        value={row[col.key]}
                        onChange={(e) => handleInputChange(e, idx, col.key)}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                      />
                    ) : (
                      <span className="truncate">{truncateText(row[col.key])}</span>
                    )}
                  </td>
                ))}
                {actions && (
                  <td className="py-4 px-6 whitespace-nowrap">
                    <div className="flex space-x-2">
                      {actions.map((action, actionIdx) => (
                        <button
                          key={actionIdx}
                          className={`px-4 py-2 rounded-md text-sm font-medium ${action.color} hover:${action.color.replace("bg-", "bg-")}-700 transition-colors duration-200`}
                          onClick={() => action.handler(row)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center p-4 bg-secondary border-t border-border">
        <button
          className={`px-4 py-2 bg-accent text-primary rounded-md hover:bg-accentHover transition-colors duration-200 ${
            currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""
          }`}
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span className="text-textSecondary">
          Page {currentPage} of {totalPages}
        </span>
        <button
          className={`px-4 py-2 bg-accent text-primary rounded-md hover:bg-accentHover transition-colors duration-200 ${
            currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""
          }`}
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Table;