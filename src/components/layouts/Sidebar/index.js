import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { FolderIcon, ChevronDownIcon, ChevronRightIcon, DatabaseIcon, TableIcon } from "lucide-react";

const Sidebar = () => {
  const router = useRouter();
  const [openSubNav, setOpenSubNav] = useState(null);
  const [activeNav, setActiveNav] = useState(null);
  const [activeSubNav, setActiveSubNav] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleToggle = (index) => {
    setOpenSubNav(openSubNav === index ? null : index);
    setActiveNav(index);
  };

  const handleSubNavClick = (parentIndex, subIndex, database, table) => {
    setActiveNav(parentIndex);
    setActiveSubNav(subIndex);

    // Navigate to /list with query parameters
    router.push({
      pathname: "/list",
      query: { database, table },
    });
  };

  useEffect(() => {
    const fetchDatabaseData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/database");
        if (!response.ok) throw new Error("Failed to fetch data");

        const data = await response.json();

        // Transform API response into menuItems format
        const transformedMenuItems = Object.keys(data.tables).map((db) => ({
          database: db,
          tables: data.tables[db],
        }));

        setMenuItems(transformedMenuItems);
      } catch (err) {
        setError("Failed to load database data.");
        console.error("Error fetching database data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDatabaseData();
  }, []);

  return (
    <div className="fixed top-0 left-0 z-50 w-72 h-screen bg-primary text-textPrimary overflow-y-auto shadow-lg border-r border-border">
      <div className="flex items-center justify-center p-5 border-b border-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-md mr-3 bg-iconBg">
          <DatabaseIcon className="w-4 h-4 text-primary" />
        </div>
        <h1 className="text-xl font-bold text-textPrimary tracking-wide">Database UI</h1>
      </div>

      {/* Loading and Error States */}
      {loading && (
        <div className="flex items-center justify-center p-8 text-textSecondary">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent mr-3"></div>
          <span>Loading...</span>
        </div>
      )}
      
      {error && (
        <div className="m-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Menu Items */}
      {!loading && !error && (
        <ul className="mt-4 space-y-1 px-2">
          {menuItems.map((item, index) => (
            <li key={index} className="rounded-md overflow-hidden">
              <div
                className={`flex items-center justify-between p-3 cursor-pointer transition-all duration-200 ${
                  activeNav === index
                    ? "bg-accent text-primary"
                    : "hover:bg-hover text-textSecondary"
                } rounded-md`}
                onClick={() => handleToggle(index)}
                aria-expanded={openSubNav === index}
                aria-controls={`subnav-${index}`}
              >
                <div className="flex items-center">
                  <FolderIcon className={`w-5 h-5 mr-2 ${activeNav === index ? "text-primary" : "text-textSecondary"}`} />
                  <span className={`text-sm font-medium ${activeNav === index ? "text-primary" : "text-textPrimary"}`}>
                    {item.database}
                  </span>
                </div>
                <div className={activeNav === index ? "text-primary" : "text-textSecondary"}>
                  {openSubNav === index ? (
                    <ChevronDownIcon className="w-5 h-5" />
                  ) : (
                    <ChevronRightIcon className="w-5 h-5" />
                  )}
                </div>
              </div>
              
              {/* Submenu with animation */}
              {openSubNav === index && (
                <ul
                  id={`subnav-${index}`}
                  className="mt-1 ml-3 pl-4 border-l border-border space-y-1"
                >
                  {item.tables.map((subItem, subIndex) => (
                    <li
                      key={subIndex}
                      className={`py-2 px-3 text-sm rounded-md cursor-pointer transition-all duration-150 flex items-center ${
                        activeSubNav === subIndex && activeNav === index
                          ? "bg-accent text-primary"
                          : "text-textSecondary hover:bg-hover hover:text-accentHover"
                      }`}
                      onClick={() =>
                        handleSubNavClick(index, subIndex, item.database, subItem)
                      }
                    >
                      <TableIcon 
                        className={`w-4 h-4 mr-2 ${
                          activeSubNav === subIndex && activeNav === index 
                            ? "text-primary" 
                            : "text-textSecondary"
                        }`} 
                      />
                      <span>{subItem}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      
      {/* Footer */}
      {!loading && !error && menuItems.length > 0 && (
        <div className="absolute bottom-0 left-0 w-full p-4 bg-secondary border-t border-border text-center">
          <p className="text-xs text-textSecondary">{menuItems.length} databases available</p>
        </div>
      )}
    </div>
  );
};

export default Sidebar;