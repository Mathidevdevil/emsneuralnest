import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex bg-gray-50 min-h-screen">
            {/* Sidebar: Mobile - conditional; Desktop - always */}
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            <div className="flex-1 md:ml-64 w-full transition-all duration-300">
                <Navbar onMenuClick={() => setSidebarOpen(!isSidebarOpen)} />
                <div className="p-4 md:p-8 mt-16 pb-12">
                    <main className="max-w-7xl mx-auto">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Layout;
