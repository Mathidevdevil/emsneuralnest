import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { Calendar, Plus, Link as LinkIcon, Trash2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Meetings = () => {
    const { user } = useAuth();
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', scheduledAt: '', link: ''
    });

    const fetchMeetings = async () => {
        try {
            const res = await api.get('/meetings');
            setMeetings(res.data);
        } catch (err) {
            toast.error('Failed to fetch meetings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeetings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/meetings', formData);
            toast.success('Meeting scheduled successfully');
            setIsModalOpen(false);
            setFormData({ title: '', description: '', scheduledAt: '', link: '' });
            fetchMeetings();
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to schedule meeting');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this meeting?')) return;
        try {
            await api.delete(`/meetings/${id}`);
            toast.success('Meeting cancelled');
            fetchMeetings();
        } catch (err) {
            toast.error('Failed to cancel meeting');
        }
    };

    // Helper to format date
    const formatDate = (dateString) => {
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Team Meetings</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    <span>Schedule Meeting</span>
                </button>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading scheduled meetings...</p>
            ) : meetings.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-lg shadow-sm border border-gray-100">
                    <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    <p className="text-gray-500 text-lg">No meetings scheduled.</p>
                    <p className="text-gray-400 text-sm">Create one to get started!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {meetings.map((meeting) => (
                        <div key={meeting._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow relative">
                            <div className="flex justify-between items-start mb-4">
                                <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                                    <Calendar size={24} />
                                </div>
                                {(user.role === 'admin' || user._id === meeting.createdBy._id || user._id === meeting.createdBy) && (
                                    <button
                                        onClick={() => handleDelete(meeting._id)}
                                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                        title="Cancel Meeting"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>

                            <h3 className="text-lg font-bold text-gray-800 mb-2">{meeting.title}</h3>
                            <div className="flex items-center text-sm text-gray-500 mb-3">
                                <Clock size={16} className="mr-2" />
                                <span>{formatDate(meeting.scheduledAt)}</span>
                            </div>

                            {meeting.description && (
                                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{meeting.description}</p>
                            )}

                            <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                                <div className="text-xs text-gray-400">
                                    Scheduled by <span className="font-medium text-gray-600">{meeting.createdBy?.name || 'Unknown'}</span>
                                </div>
                                {meeting.link && (
                                    <a
                                        href={meeting.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                                    >
                                        <LinkIcon size={16} className="mr-1" />
                                        Join
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Schedule New Meeting"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Meeting Title</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            placeholder="e.g. Weekly Standup"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Date & Time</label>
                        <input
                            type="datetime-local"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.scheduledAt}
                            onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Meeting Link <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <input
                            type="url"
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.link}
                            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                            placeholder="https://meet.google.com/..."
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Description</label>
                        <textarea
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Agenda or details..."
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-bold transition-colors">
                        Schedule Meeting
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Meetings;
