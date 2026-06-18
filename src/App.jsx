import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Upload from "./pages/Upload.jsx";
import Records from "./pages/Records.jsx";
import ErrorPreview from "./pages/ErrorPreview.jsx";
import Rules from "./pages/Rules.jsx";
import History from "./pages/History.jsx";
import { ValidationProvider } from "./api/ValidationContext.jsx";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <ValidationProvider>
      {/* On mobile: sidebar is fixed/overlay so main fills 100% width.
          On lg+: sidebar is in flow (w-56) + main fills the rest. */}
      <div className="flex h-screen overflow-hidden bg-ink-50">
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        {/* Main content — always full width on mobile since sidebar is fixed/out-of-flow */}
        <main className="flex-1 min-w-0 h-full overflow-hidden">
          <Routes>
            <Route path="/" element={<Dashboard onOpenSidebar={openSidebar} />} />
            <Route path="/upload" element={<Upload onOpenSidebar={openSidebar} />} />
            <Route path="/records" element={<Records onOpenSidebar={openSidebar} />} />
            <Route path="/errors" element={<ErrorPreview onOpenSidebar={openSidebar} />} />
            <Route path="/rules" element={<Rules onOpenSidebar={openSidebar} />} />
            <Route path="/history" element={<History onOpenSidebar={openSidebar} />} />
          </Routes>
        </main>
      </div>
    </ValidationProvider>
  );
}
