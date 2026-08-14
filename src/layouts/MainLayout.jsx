import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from '../components/layout/Sidebar';
import AdminSidebar from '../components/admin/AdminSidebar';
import Navbar from '../components/layout/Navbar';

const MainLayout = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCompactSidebar, setIsCompactSidebar] = useState(false);

  // Check if current user is admin or navigating admin routes
  const isAdmin = user?.role === 'admin' || location.pathname.startsWith('/admin');

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen font-sans transition-colors duration-300 bg-[#F8FAF9] dark:bg-[#07110D] text-[#0F172A] dark:text-[#F8FAFC]">
      {/* Sidebar Navigation */}
      {isAdmin ? (
        <AdminSidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          isCompact={isCompactSidebar}
          onToggleCompact={() => setIsCompactSidebar(!isCompactSidebar)}
        />
      ) : (
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)} />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
