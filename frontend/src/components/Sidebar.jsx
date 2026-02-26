import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, UserCheck, Briefcase, DollarSign, Activity, LogOut, User, Calendar } from 'lucide-react';

import logo from '../assets/logo.png';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [logoError, setLogoError] = useState(false);

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        // { path: '/customers', label: 'Customers', icon: <Users size={20} /> },
        // { path: '/leads', label: 'Leads', icon: <UserCheck size={20} /> },
        // { path: '/deals', label: 'Deals', icon: <DollarSign size={20} /> },
        { path: '/activities', label: 'Activities', icon: <Activity size={20} /> },
        { path: '/meetings', label: 'Meetings', icon: <Calendar size={20} /> },
    ];

    // ... earlier code
    // Filter for Employee
    let displayedItems = navItems;
    if (user?.role === 'employee') {
        displayedItems = [
            { path: '/activities', label: 'Activities', icon: <Activity size={20} /> },
            { path: '/meetings', label: 'Meetings', icon: <Calendar size={20} /> },
            { path: '/attendance', label: 'Attendance', icon: <Users size={20} /> }
        ];
    } else if (user?.role === 'admin') {
        const insertIndex = navItems.findIndex(item => item.label === 'Dashboard') + 1;
        // Copy to avoid mutating original for re-renders
        displayedItems = [...navItems];
        displayedItems.splice(insertIndex, 0, { path: '/employees', label: 'Employees', icon: <Briefcase size={20} /> });
        displayedItems.push({ path: '/attendance', label: 'Attendance', icon: <Users size={20} /> });
        // Meetings is already in navItems which is spread here, so it will be included
    }

    return (
        <div className={`
            w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 shadow-xl z-30 transition-transform duration-300
            ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
            md:translate-x-0
        `}>
            {/* Header */}
            <div className="p-6 text-2xl font-bold border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    {!logoError ? (
                        <img
                            src={logo}
                            alt="NeuralNest"
                            className="h-10 w-auto object-contain"
                            onError={() => setLogoError(true)}
                        />
                    ) : (
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white text-lg">N</span>
                            </div>
                            <span className="tracking-wide text-lg">NeuralNest Portal</span>
                        </div>
                    )}
                </div>
                {/* Mobile close button */}
                <button onClick={() => setIsOpen(false)} className="md:hidden text-gray-400 hover:text-white">
                    <LogOut size={20} className="rotate-180" />
                </button>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {displayedItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsOpen(false)} // Close on click (mobile)
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${location.pathname === item.path
                            ? 'bg-blue-600 shadow-md translate-x-1'
                            : 'hover:bg-slate-800 hover:text-blue-200'
                            }`}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
            <div className="p-4 border-t border-slate-800 bg-slate-900">
                <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center space-x-3 p-3 hover:bg-slate-800 rounded-lg mb-2 transition-colors">
                    <User size={20} />
                    <span>Profile</span>
                </Link>
                <button onClick={logout} className="flex items-center space-x-3 p-3 w-full text-left bg-red-600/10 text-red-400 hover:bg-red-600 hover:text-white rounded-lg transition-colors border border-transparent hover:border-red-500">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
