import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Customers from './pages/Customers';
import Leads from './pages/Leads';
import Deals from './pages/Deals';
import Activities from './pages/Activities';
import Attendance from './pages/Attendance';
import Profile from './pages/Profile';
import Meetings from './pages/Meetings';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<PrivateRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            {/* Removed CRM modules as per request */}
            {/* <Route path="/customers" element={<Customers />} /> */}
            {/* <Route path="/leads" element={<Leads />} /> */}
            {/* <Route path="/deals" element={<Deals />} /> */}
            <Route path="/activities" element={<Activities />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/profile" element={<Profile />} />

            {/* Admin only routes */}
            <Route element={<PrivateRoute allowedRoles={['admin']} />}>
              <Route path="/employees" element={<Employees />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
