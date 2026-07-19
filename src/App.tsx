import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { dbService } from './services/db';

// Layout Components
import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';

// Public Pages
import { Home } from './pages/Home';
import { About } from './pages/About';
import { FreePDFs } from './pages/FreePDFs';
import { PaidPDFs } from './pages/PaidPDFs';
import { PDFDetails } from './pages/PDFDetails';
import { PlanDetails } from './pages/PlanDetails';
import { Contact } from './pages/Contact';
import { Videos } from './pages/Videos';
import { Login } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';

// Admin Pages (Lazy Loaded for Optimal Production Performance)
const Dashboard = React.lazy(() => import('./pages/Admin/Dashboard').then(m => ({ default: m.Dashboard })));
const Bookings = React.lazy(() => import('./pages/Admin/Bookings').then(m => ({ default: m.Bookings })));
const Contacts = React.lazy(() => import('./pages/Admin/Contacts').then(m => ({ default: m.Contacts })));
const Plans = React.lazy(() => import('./pages/Admin/Plans').then(m => ({ default: m.Plans })));
const Products = React.lazy(() => import('./pages/Admin/Products').then(m => ({ default: m.Products })));
const UsersManager = React.lazy(() => import('./pages/Admin/Users').then(m => ({ default: m.UsersManager })));
const SettingsPage = React.lazy(() => import('./pages/Admin/Settings').then(m => ({ default: m.SettingsPage })));
const FooterCMS = React.lazy(() => import('./pages/Admin/FooterCMS').then(m => ({ default: m.FooterCMS })));
const Approvals = React.lazy(() => import('./pages/Admin/Approvals').then(m => ({ default: m.Approvals })));
const YouTubeManager = React.lazy(() => import('./pages/Admin/YouTubeManager').then(m => ({ default: m.YouTubeManager })));
const RoleAccessManager = React.lazy(() => import('./pages/Admin/RoleAccessManager').then(m => ({ default: m.RoleAccessManager })));
const Analytics = React.lazy(() => import('./pages/Admin/Analytics').then(m => ({ default: m.Analytics })));
const Storage = React.lazy(() => import('./pages/Admin/Storage').then(m => ({ default: m.Storage })));

// Custom 404 Page
import { NotFound } from './pages/NotFound';

// Public Layout Wrapper
const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
      <div>
        <AnnouncementBar />
        <Header />
        <main>
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          
          {/* Public Website Experience */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/free-pdfs" element={<FreePDFs />} />
            <Route path="/paid-pdfs" element={<PaidPDFs />} />
            <Route path="/pdf/:id" element={<PDFDetails />} />
            <Route path="/plan/:id" element={<PlanDetails />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Secure CMS Console Experience */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="plans" element={<Plans />} />
            <Route path="products" element={<Products />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="users" element={<UsersManager />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="footer" element={<FooterCMS />} />
            <Route path="approvals" element={<Approvals />} />
            <Route path="youtube" element={<YouTubeManager />} />
            <Route path="role-access" element={<RoleAccessManager />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="storage" element={<Storage />} />
          </Route>

          {/* Fallback to safety with custom 404 Page */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
