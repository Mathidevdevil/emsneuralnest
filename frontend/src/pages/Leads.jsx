import { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';

const Leads = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', status: 'New'
    });
    const [editingId, setEditingId] = useState(null);

    const fetchLeads = async () => {
        try {
            const res = await api.get('/leads');
            setLeads(res.data);
        } catch (err) {
            toast.error('Failed to fetch leads');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/leads/${editingId}`, formData);
                toast.success('Lead updated');
            } else {
                await api.post('/leads', formData);
                toast.success('Lead added');
            }
            fetchLeads();
            handleCloseModal();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this lead?')) {
            try {
                await api.delete(`/leads/${id}`);
                toast.success('Lead deleted');
                fetchLeads();
            } catch (err) {
                toast.error('Failed to delete lead');
            }
        }
    };

    const handleEdit = (lead) => {
        setFormData({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            status: lead.status
        });
        setEditingId(lead._id);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', email: '', phone: '', status: 'New' });
        setEditingId(null);
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Email', accessor: 'email' },
        { header: 'Phone', accessor: 'phone' },
        {
            header: 'Status', accessor: 'status', render: (item) => {
                const colors = {
                    'New': 'bg-blue-100 text-blue-800',
                    'Contacted': 'bg-yellow-100 text-yellow-800',
                    'Qualified': 'bg-green-100 text-green-800',
                    'Lost': 'bg-red-100 text-red-800',
                    'Won': 'bg-purple-100 text-purple-800'
                };
                return (
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${colors[item.status] || 'bg-gray-100'}`}>
                        {item.status}
                    </span>
                );
            }
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Leads</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} />
                    <span>Add Lead</span>
                </button>
            </div>

            <Table
                columns={columns}
                data={leads}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Lead' : 'Add Lead'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm">Name</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Email</label>
                        <input type="email" className="w-full border p-2 rounded" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Phone</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Status</label>
                        <select className="w-full border p-2 rounded" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Qualified">Qualified</option>
                            <option value="Lost">Lost</option>
                            <option value="Won">Won</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                        {editingId ? 'Update' : 'Add'}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Leads;
