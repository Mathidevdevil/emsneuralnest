import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Profile = () => {
    const { user } = useAuth();
    const [file, setFile] = useState(null);
    const [uploadedPath, setUploadedPath] = useState(user?.profilePhoto || '');

    // Sync state if user context updates (e.g. on initial load)
    useEffect(() => {
        if (user?.profilePhoto) {
            setUploadedPath(user.profilePhoto);
        }
    }, [user]);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);

        try {
            // Note: In real app, update user context with new photo URL
            const res = await api.post('/users/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadedPath(res.data.filePath);
            alert('Photo uploaded successfully: ' + res.data.filePath);
        } catch (err) {
            console.error(err);
            alert('Upload failed');
        }
    };

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        confirmPassword: ''
    });

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords don't match");
            return;
        }

        try {
            await api.put('/users/profile', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
            alert('Profile updated successfully');
            // Ideally refetch user context here, but for now page reload or simple alert is okay
        } catch (err) {
            console.error(err);
            alert('Update failed');
        }
    };

    return (
        <div className="bg-white p-4 md:p-8 rounded-lg shadow-md max-w-lg mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center">My Profile</h2>

            <div className="flex flex-col items-center mb-8 border-b pb-6">
                <div className="w-24 h-24 bg-gray-300 rounded-full mb-4 overflow-hidden flex items-center justify-center relative group">
                    {uploadedPath ? (
                        <img
                            src={uploadedPath.startsWith('http') ? uploadedPath : `http://localhost:5000${uploadedPath}`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="text-2xl text-gray-600">{user?.name?.charAt(0)}</span>
                    )}
                </div>
                {/* Upload controls removed as per request */}
                {/* <div className="flex space-x-2">
                    <input type="file" onChange={handleFileChange} className="text-sm" />
                    <button onClick={handleUpload} className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">Upload Photo</button>
                </div> */}
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                    <label className="block text-gray-600 text-sm font-bold">Name</label>
                    <input type="text" className="w-full border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                    <label className="block text-gray-600 text-sm font-bold">Email</label>
                    <input type="email" className="w-full border p-2 rounded" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div>
                    <label className="block text-gray-600 text-sm font-bold">New Password <span className="text-xs font-normal text-gray-400">(Leave blank to keep current)</span></label>
                    <input type="password" className="w-full border p-2 rounded" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                </div>
                <div>
                    <label className="block text-gray-600 text-sm font-bold">Confirm New Password</label>
                    <input type="password" className="w-full border p-2 rounded" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
                </div>

                <div className="pt-4">
                    <button type="submit" className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 font-bold">Update Profile</button>
                </div>
            </form>
        </div>
    );
};
export default Profile;
