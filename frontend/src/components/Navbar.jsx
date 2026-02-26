import { useAuth } from '../context/AuthContext';
import { Bell, Search, Menu } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
    const { user } = useAuth();
    return (
        <div className="h-16 bg-white shadow-sm flex items-center justify-between px-4 md:px-6 fixed top-0 left-0 md:left-64 right-0 z-10 border-b border-gray-200 transition-all duration-300">
            <div className="flex items-center">
                <button onClick={onMenuClick} className="mr-4 md:hidden text-gray-600 hover:text-blue-600">
                    <Menu size={24} />
                </button>

                <div className="flex items-center text-gray-400 bg-gray-100 rounded-lg px-3 py-2">
                    <Search size={18} className="mr-2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-transparent focus:outline-none text-sm text-gray-600 placeholder-gray-400 w-32 md:w-64"
                    />
                </div>
            </div>

            <div className="flex items-center space-x-4 md:space-x-6">
                <button className="relative text-gray-500 hover:text-blue-600 transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <div className="flex items-center space-x-3 border-l pl-4 md:pl-6 border-gray-200">
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-700 font-medium">Hello, {user?.name}</span>
                        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold overflow-hidden">
                            {user?.profilePhoto ? (
                                <img
                                    src={user.profilePhoto.startsWith('http') ? user.profilePhoto : `http://localhost:5000${user.profilePhoto}`}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                user?.name?.charAt(0)
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
