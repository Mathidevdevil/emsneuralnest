import { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';

const Activities = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        type: 'Development', title: '', description: ''
    });
    const [editingId, setEditingId] = useState(null);

    const fetchActivities = async () => {
        try {
            const res = await api.get('/activities');
            setActivities(res.data);
        } catch (err) {
            toast.error('Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const handleEdit = (item) => {
        setFormData({
            type: item.type,
            title: item.title,
            description: item.description
        });
        setEditingId(item._id);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await api.delete(`/activities/${id}`);
            toast.success('Task deleted');
            fetchActivities();
        } catch (err) {
            toast.error('Failed to delete task');
        }
    };

    const handleRealSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/activities/${editingId}`, formData);
                toast.success('Task updated');
            } else {
                await api.post('/activities', formData);
                toast.success('Task created');
            }
            fetchActivities();
            setIsModalOpen(false);
            setEditingId(null);
            setFormData({ type: 'Development', title: '', description: '' });
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed');
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({ type: 'Development', title: '', description: '' });
    };

    const columns = [
        {
            header: 'Type',
            accessor: 'type',
            render: (item) => {
                const colors = {
                    'Development': 'bg-blue-100 text-blue-800',
                    'Design': 'bg-purple-100 text-purple-800',
                    'Testing': 'bg-orange-100 text-orange-800',
                    'Meeting': 'bg-green-100 text-green-800',
                    'Deployment': 'bg-red-100 text-red-800',
                    'Other': 'bg-gray-100 text-gray-800'
                };
                return <span className={`uppercase font-bold text-xs px-2 py-1 rounded ${colors[item.type] || 'bg-gray-200'}`}>{item.type}</span>;
            }
        },
        { header: 'Title', accessor: 'title', render: (item) => <span className="font-semibold text-gray-700">{item.title}</span> },
        { header: 'Description', accessor: 'description', render: (item) => <span className="text-gray-500 text-sm truncate max-w-xs block" title={item.description}>{item.description}</span> },
        { header: 'Logged By', accessor: 'performedBy', render: (item) => item.performedBy?.name || 'Unknown' },
        { header: 'Date', accessor: 'createdAt', render: (item) => new Date(item.createdAt).toLocaleString() },
    ];

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Project Tasks</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} />
                    <span>Log Task</span>
                </button>
            </div>

            <Table
                columns={columns}
                data={activities}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? "Edit Task" : "Log New Task"}
            >
                <form onSubmit={handleRealSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Task Type</label>
                        <select className="w-full border p-2 rounded" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                            <option value="Development">Development</option>
                            <option value="Design">Design</option>
                            <option value="Testing">Testing</option>
                            <option value="Meeting">Meeting</option>
                            <option value="Deployment">Deployment</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Title</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            placeholder="e.g. Fix Login Bug"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Description</label>
                        <textarea
                            className="w-full border p-2 rounded h-24"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Details about the task..."
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-bold">
                        {editingId ? "Update Task" : "Create Task"}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Activities;
