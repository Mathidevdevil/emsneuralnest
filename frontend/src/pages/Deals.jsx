import { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';

const Deals = () => {
    const [deals, setDeals] = useState([]);
    const [customers, setCustomers] = useState([]); // For customer selection dropdown
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '', value: '', stage: 'Prospect', customer: ''
    });
    const [editingId, setEditingId] = useState(null);

    const fetchDeals = async () => {
        try {
            const res = await api.get('/deals');
            setDeals(res.data);
        } catch (err) {
            toast.error('Failed to fetch deals');
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/customers');
            setCustomers(res.data);
        } catch (err) { }
    };

    useEffect(() => {
        fetchDeals();
        fetchCustomers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/deals/${editingId}`, formData);
                toast.success('Deal updated');
            } else {
                await api.post('/deals', formData);
                toast.success('Deal added');
            }
            fetchDeals();
            handleCloseModal();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this deal?')) {
            try {
                await api.delete(`/deals/${id}`);
                toast.success('Deal deleted');
                fetchDeals();
            } catch (err) {
                toast.error('Failed to delete deal');
            }
        }
    };

    const handleEdit = (deal) => {
        setFormData({
            title: deal.title,
            value: deal.value,
            stage: deal.stage,
            customer: deal.customer?._id || ''
        });
        setEditingId(deal._id);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ title: '', value: '', stage: 'Prospect', customer: '' });
        setEditingId(null);
    };

    const columns = [
        { header: 'Title', accessor: 'title' },
        { header: 'Value', accessor: 'value', render: (item) => `$${item.value}` },
        { header: 'Customer', accessor: 'customer', render: (item) => item.customer?.name || 'N/A' },
        {
            header: 'Stage', accessor: 'stage', render: (item) => {
                const colors = {
                    'Prospect': 'bg-blue-100 text-blue-800',
                    'Negotiation': 'bg-yellow-100 text-yellow-800',
                    'Closed Won': 'bg-green-100 text-green-800',
                    'Closed Lost': 'bg-red-100 text-red-800'
                };
                return (
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${colors[item.stage] || 'bg-gray-100'}`}>
                        {item.stage}
                    </span>
                );
            }
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Deals</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} />
                    <span>Create Deal</span>
                </button>
            </div>

            <Table
                columns={columns}
                data={deals}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Deal' : 'Create Deal'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm">Title</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Value ($)</label>
                        <input type="number" className="w-full border p-2 rounded" value={formData.value} onChange={(e) => setFormData({ ...formData, value: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Customer</label>
                        <select className="w-full border p-2 rounded" value={formData.customer} onChange={(e) => setFormData({ ...formData, customer: e.target.value })} required>
                            <option value="">Select Customer</option>
                            {customers.map(c => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm">Stage</label>
                        <select className="w-full border p-2 rounded" value={formData.stage} onChange={(e) => setFormData({ ...formData, stage: e.target.value })}>
                            <option value="Prospect">Prospect</option>
                            <option value="Negotiation">Negotiation</option>
                            <option value="Closed Won">Closed Won</option>
                            <option value="Closed Lost">Closed Lost</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                        {editingId ? 'Update' : 'Create'}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Deals;
