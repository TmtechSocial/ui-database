import Sidebar from "../Sidebar";

const AppShell = ({ children }) => {
  return (
    <main className="grid h-screen grid-cols-[250px_1fr]">
      {/* Sidebar */}
      <div className="bg-gray-800 text-white">
        <Sidebar />
      </div>
      {/* Main Content */}
      <div className="p-4 bg-gray-100">
        {children}
      </div>
    </main>
  );
};

export default AppShell;
