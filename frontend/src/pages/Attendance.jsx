import { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Clock, CheckCircle, XCircle } from 'lucide-react';

const Attendance = () => {
    const [attendanceHistory, setAttendanceHistory] = useState([]);
    const [todayStatus, setTodayStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAttendance = async () => {
        try {
            const [historyRes, todayRes] = await Promise.all([
                api.get('/attendance'),
                api.get('/attendance/today')
            ]);
            setAttendanceHistory(historyRes.data);
            setTodayStatus(todayRes.data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load attendance data. Please check connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    const handleCheckIn = async () => {
        try {
            await api.post('/attendance/checkin');
            toast.success('Checked in successfully');
            fetchAttendance();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Check-in failed');
        }
    };

    const handleCheckOut = async () => {
        try {
            await api.post('/attendance/checkout');
            toast.success('Checked out successfully');
            fetchAttendance();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Check-out failed');
        }
    };

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const [formData, setFormData] = useState({
        status: '',
        checkIn: '',
        checkOut: ''
    });

    const handleEdit = (record) => {
        setCurrentRecord(record);
        setFormData({
            status: record.status,
            checkIn: record.checkIn ? new Date(record.checkIn).toISOString().slice(0, 16) : '',
            checkOut: record.checkOut ? new Date(record.checkOut).toISOString().slice(0, 16) : ''
        });
        setIsEditModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this attendance record?')) return;
        try {
            await api.delete(`/attendance/${id}`);
            toast.success('Record deleted');
            fetchAttendance();
        } catch (err) {
            toast.error('Failed to delete record');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/attendance/${currentRecord._id}`, formData);
            toast.success('Record updated');
            setIsEditModalOpen(false);
            fetchAttendance();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Update failed');
        }
    };

    const columns = [
        { header: 'Date', accessor: 'date' },
        {
            header: 'Status', accessor: 'status', render: (item) => (
                <span className={`px-2 py-1 rounded text-xs font-bold ${item.status === 'Present' ? 'bg-green-100 text-green-800' :
                    item.status === 'Absent' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {item.status}
                </span>
            )
        },
        { header: 'Check In', accessor: 'checkIn', render: (item) => item.checkIn ? new Date(item.checkIn).toLocaleTimeString() : '-' },
        { header: 'Check Out', accessor: 'checkOut', render: (item) => item.checkOut ? new Date(item.checkOut).toLocaleTimeString() : '-' },
        { header: 'Duration (mins)', accessor: 'workDuration', render: (item) => item.workDuration ? `${item.workDuration} m` : '-' },
    ];

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Attendance & Work Log</h2>

            {/* Today's Status Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-2xl">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-700">Today's Status: {new Date().toLocaleDateString()}</h3>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${todayStatus?.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                        {todayStatus?.status || 'Not Checked In'}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center space-x-2 text-gray-500 mb-1">
                            <Clock size={16} />
                            <span className="text-xs uppercase font-bold">Check In</span>
                        </div>
                        <p className="text-xl font-mono font-medium text-gray-800">
                            {todayStatus?.checkIn ? new Date(todayStatus.checkIn).toLocaleTimeString() : '--:--'}
                        </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center space-x-2 text-gray-500 mb-1">
                            <Clock size={16} />
                            <span className="text-xs uppercase font-bold">Check Out</span>
                        </div>
                        <p className="text-xl font-mono font-medium text-gray-800">
                            {todayStatus?.checkOut ? new Date(todayStatus.checkOut).toLocaleTimeString() : '--:--'}
                        </p>
                    </div>
                </div>

                <div className="flex space-x-4">
                    <button
                        onClick={handleCheckIn}
                        disabled={todayStatus?.checkIn}
                        className={`flex-1 py-3 rounded-lg flex items-center justify-center space-x-2 font-medium transition-colors ${todayStatus?.checkIn
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                            }`}
                    >
                        <CheckCircle size={18} />
                        <span>Check In</span>
                    </button>
                    <button
                        onClick={handleCheckOut}
                        disabled={!todayStatus?.checkIn || todayStatus?.checkOut}
                        className={`flex-1 py-3 rounded-lg flex items-center justify-center space-x-2 font-medium transition-colors ${!todayStatus?.checkIn || todayStatus?.checkOut
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-red-600 text-white hover:bg-red-700 shadow-md hover:shadow-lg'
                            }`}
                    >
                        <XCircle size={18} />
                        <span>Check Out</span>
                    </button>
                </div>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">History</h3>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <Table
                    columns={columns}
                    data={attendanceHistory}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>

            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Attendance Record"
            >
                <form onSubmit={handleUpdate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <select
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Leave">Leave</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Check In Time</label>
                        <input
                            type="datetime-local"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            value={formData.checkIn}
                            onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Check Out Time</label>
                        <input
                            type="datetime-local"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                            value={formData.checkOut}
                            onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setIsEditModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Attendance;
