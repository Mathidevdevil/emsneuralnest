import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { Mail, Lock, ArrowRight, MessageSquare } from 'lucide-react';
import Modal from '../components/Modal';
import logo from '../assets/logo.png';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [logoError, setLogoError] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Contact Admin State
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [contactData, setContactData] = useState({ name: '', email: '', message: '' });
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
            toast.success('Welcome back!');
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Login Failed');
        } finally {
            setLoading(false);
        }
    };

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post('/auth/contact-admin', contactData);
            toast.success('Request sent to Admin successfully');
            setIsContactModalOpen(false);
            setContactData({ name: '', email: '', message: '' });
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-100">
            {/* Left Side - Image/Brand */}
            <div className="hidden lg:flex w-1/2 bg-slate-900 items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 z-0"></div>
                <div className="z-10 text-center px-10">
                    {!logoError ? (
                        <img
                            src={logo}
                            alt="NeuralNest"
                            className="h-24 mx-auto mb-6 object-contain"
                            onError={() => setLogoError(true)}
                        />
                    ) : (
                        <div className="mb-6">
                            <div className="w-20 h-20 mx-auto flex items-center justify-center mb-8">
                                <span className="text-4xl text-white font-bold">N</span>
                            </div>
                            <h1 className="text-4xl font-bold text-white mb-6">NeuralNest Employees Portal</h1>
                        </div>
                    )}
                    <p className="text-blue-200 text-xl leading-relaxed">
                        Manage your tasks, projects, and team with elegance and efficiency.
                    </p>
                </div>
                {/* Decorative circles */}
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Welcome Back</h2>
                        <p className="text-gray-500">Sign in to access your dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="admin@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                                    Forgot your password?
                                </a>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                            {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500">
                        <p>Don't have an account?
                            <button
                                onClick={() => setIsContactModalOpen(true)}
                                className="ml-1 font-medium text-blue-600 hover:text-blue-500 hover:underline focus:outline-none"
                            >
                                Contact Admin
                            </button>
                        </p>
                    </div>
                </div>
            </div>

            {/* Contact Admin Modal */}
            <Modal
                isOpen={isContactModalOpen}
                onClose={() => setIsContactModalOpen(false)}
                title="Request Access"
            >
                <form onSubmit={handleContactSubmit} className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">
                        Please fill out your details. The administrator will be notified of your request.
                    </p>

                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Your Name</label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                            value={contactData.name}
                            onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                            placeholder="John Doe"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Your Email</label>
                        <input
                            type="email"
                            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                            value={contactData.email}
                            onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                            placeholder="john@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">Message</label>
                        <textarea
                            className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none h-24 resize-none"
                            value={contactData.message}
                            onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                            placeholder="I would like to request access for..."
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={sending}
                        className={`w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors flex justify-center items-center ${sending ? 'opacity-70' : ''}`}
                    >
                        {sending ? 'Sending...' : 'Send Request'}
                        {!sending && <MessageSquare className="ml-2 h-4 w-4" />}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default Login;
