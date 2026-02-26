import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, UserCheck, DollarSign, Briefcase } from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        customers: 0,
        leads: 0,
        deals: 0,
        employees: 0,
        recentActivities: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // In a real app, you'd have a specific dashboard stats API
                // Here we might just fetch counts or mock it for now since we don't have a stats endpoint yet
                // Let's create a quick way to get counts or just show 0 for now until data is populated
                const [activitiesRes] = await Promise.all([
                    // api.get('/customers'),
                    // api.get('/leads'),
                    // api.get('/deals'),
                    api.get('/activities')
                ]);

                // If admin, maybe fetch employees count
                let employeesCount = 0;
                if (user.role === 'admin') {
                    const employeesRes = await api.get('/users');
                    employeesCount = employeesRes.data.length;
                }

                // Calculate stats from activities (Project Tasks)
                const tasks = activitiesRes.data;
                const totalTasks = tasks.length;
                const devTasks = tasks.filter(t => t.type === 'Development').length;
                const designTasks = tasks.filter(t => t.type === 'Design').length;
                const otherTasks = totalTasks - devTasks - designTasks;

                setStats({
                    totalTasks,
                    devTasks,
                    designTasks,
                    employees: employeesCount,
                    recentActivities: tasks.slice(0, 5)
                });
            } catch (err) {
                console.error("Error fetching dashboard stats", err);
            }
        };

        fetchStats();
    }, [user.role]);

    const data = [
        { name: 'Development', count: stats.devTasks || 0 },
        { name: 'Design', count: stats.designTasks || 0 },
        { name: 'Other', count: stats.otherTasks || (stats.totalTasks - (stats.devTasks || 0) - (stats.designTasks || 0)) },
    ];

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Dashboard</h2>

            {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                    ... removed ...
                </div>
                ...
            </div> */}

            <div className={`grid grid-cols-1 md:grid-cols-2 ${user.role === 'admin' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6 mb-8`}>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Tasks</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalTasks || 0}</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                        <Briefcase size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">Dev Tasks</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{stats.devTasks || 0}</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg text-green-600">
                        <Briefcase size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">Design Tasks</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{stats.designTasks || 0}</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                        <Briefcase size={24} />
                    </div>
                </div>
                {user.role === 'admin' && (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                        <div>
                            <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Employees</p>
                            <p className="text-3xl font-bold text-gray-800 mt-1">{stats.employees}</p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                            <Briefcase size={24} />
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Overview</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Recent Activities</h3>
                    <ul className="space-y-4">
                        {stats.recentActivities.length > 0 ? (
                            stats.recentActivities.map((activity) => (
                                <li key={activity._id} className="border-b last:border-0 pb-2">
                                    <div className="flex justify-between">
                                        <p className="text-sm font-semibold text-gray-800">{activity.title}</p>
                                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">{activity.type}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 truncate">{activity.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">{new Date(activity.createdAt).toLocaleDateString()}</p>
                                </li>
                            ))
                        ) : (
                            <p className="text-gray-500">No recent activities.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
