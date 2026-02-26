import { useState, useEffect } from 'react';
import api from '../api/axios';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', company: '', address: '', status: 'active'
    });
    const [editingId, setEditingId] = useState(null);

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/customers');
            setCustomers(res.data);
        } catch (err) {
            toast.error('Failed to fetch customers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/customers/${editingId}`, formData);
                toast.success('Customer updated');
            } else {
                await api.post('/customers', formData);
                toast.success('Customer added');
            }
            fetchCustomers();
            handleCloseModal();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Operation failed');
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/customers/export', {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'customers.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            toast.error('Failed to export customers');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                await api.delete(`/customers/${id}`);
                toast.success('Customer deleted');
                fetchCustomers();
            } catch (err) {
                toast.error('Failed to delete customer');
            }
        }
    };

    const handleEdit = (customer) => {
        setFormData({
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            company: customer.company,
            address: customer.address,
            status: customer.status
        });
        setEditingId(customer._id);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', email: '', phone: '', company: '', address: '', status: 'active' });
        setEditingId(null);
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Email', accessor: 'email' },
        { header: 'Phone', accessor: 'phone' },
        { header: 'Company', accessor: 'company' },
        {
            header: 'Status', accessor: 'status', render: (item) => (
                <span className={`px-2 py-1 rounded text-xs text-white ${item.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {item.status}
                </span>
            )
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Customers</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} />
                    <span>Add Customer</span>
                </button>
                <button
                    onClick={handleExport}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 ml-2"
                >
                    <span>Export to Excel</span>
                </button>
            </div>

            <Table
                columns={columns}
                data={customers}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Customer' : 'Add Customer'}
            >
                <form onSubmit={handleSubmit} className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2 space-y-4">
                        {/* To fix grid layout nesting issue, I'll allow simple stacking for simplicity or carefully adjust classes. */}
                        {/* Let's keep it simple stacking inside the grid logic or just single column for safety */}
                    </div>
                    {/* Simplified Form Fields */}
                    <div className="md:col-span-1">
                        <label className="block text-gray-700 text-sm">Name</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-gray-700 text-sm">Email</label>
                        <input type="email" className="w-full border p-2 rounded" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-gray-700 text-sm">Phone</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-gray-700 text-sm">Company</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-gray-700 text-sm">Address</label>
                        <input type="text" className="w-full border p-2 rounded" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-gray-700 text-sm">Status</label>
                        <select className="w-full border p-2 rounded" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 mt-4">
                            {editingId ? 'Update' : 'Add'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Customers;
