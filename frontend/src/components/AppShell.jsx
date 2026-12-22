import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import FlashMessages from './FlashMessages';

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeEventId, setActiveEventId] = useState(null);

  return (
    <>
      <Navbar
        showSidebarToggle
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />
      <div className="app-shell d-flex">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeEventId={activeEventId}
        />
        <main className="main-content flex-grow-1">
          <FlashMessages />
          <Outlet context={{ setActiveEventId }} />
        </main>
      </div>
    </>
  );
}
