import React, { useEffect, useState } from 'react';
import { 
  Shield, Users, Clipboard, Search, Check, X, ShieldCheck, 
  Clock, History, Copy, Save, Trash2, ArrowRight, UserCheck, 
  HelpCircle, ChevronDown, ChevronRight, Filter, AlertTriangle, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dbService } from '../../services/db';
import { User, AdminPermissions, TemporaryPermission, DetailedAuditLog } from '../../types';

export const RoleAccessManager: React.FC = () => {
  const { user } = useAuth();
  
  // State
  const [activeTab, setActiveTab] = useState<'users' | 'templates' | 'audit'>('users');
  const [admins, setAdmins] = useState<User[]>([]);
  const [permissionsList, setPermissionsList] = useState<AdminPermissions[]>([]);
  const [customRoles, setCustomRoles] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [tempPermissions, setTempPermissions] = useState<TemporaryPermission[]>([]);
  const [auditLogs, setAuditLogs] = useState<DetailedAuditLog[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Selection
  const [selectedAdmin, setSelectedAdmin] = useState<User | null>(null);
  const [activePermissions, setActivePermissions] = useState<any>(null);
  
  // Temporary Permission Forms
  const [tempModule, setTempModule] = useState<string>('');
  const [tempAction, setTempAction] = useState<string>('');
  const [tempDuration, setTempDuration] = useState<'1_hour' | '1_day' | '7_days' | '30_days' | 'custom'>('1_day');
  const [tempCustomDate, setTempCustomDate] = useState<string>('');
  const [tempError, setTempError] = useState<string>('');
  const [tempSuccess, setTempSuccess] = useState<string>('');

  // Save Template Modal
  const [showSaveTplModal, setShowSaveTplModal] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplError, setTplError] = useState('');

  // Create Role Modal
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');
  const [roleError, setRoleError] = useState('');

  // Expandable modules for permission matrix
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    core: true,
    content: false,
    media: false,
    admin: false,
    system: false
  });

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const usersData = await dbService.getAdmins();
      const permsData = await dbService.getAdminPermissionsList();
      const rolesData = await dbService.getCustomRoles();
      const templatesData = await dbService.getPermissionTemplates();
      const tempsData = await dbService.getTemporaryPermissions();
      const auditsData = await dbService.getDetailedAuditLogs();

      setAdmins(usersData);
      setPermissionsList(permsData);
      setCustomRoles(rolesData);
      setTemplates(templatesData);
      setTempPermissions(tempsData);
      setAuditLogs(auditsData);

      // If we already had a selected admin, reload their profile permissions
      if (selectedAdmin) {
        const updated = permsData.find(p => p.id === selectedAdmin.id);
        if (updated) {
          setActivePermissions(updated.permissions);
        }
      }
    } catch (e) {
      console.warn('Error fetching roles and access details', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    // Poll expired temporary permissions every 30 seconds
    const interval = setInterval(() => {
      dbService.getTemporaryPermissions().then(setTempPermissions);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Secure route restriction
  if (user?.role !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto animate-pulse border border-red-100 shadow-sm">
          ⚠️
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black font-display text-slate-900 tracking-tight">403 Unauthorized Access</h2>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Your active session lacks Super Administrator rights. Only root Super Admins can alter access level matrices, configure custom templates, or inspect system-level security logs.
          </p>
        </div>
        <div className="pt-2">
          <button 
            onClick={() => window.location.href = '/admin/dashboard'}
            className="px-6 py-2.5 rounded-full bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition shadow-sm"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Filter admins
  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          admin.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          admin.phone.includes(searchQuery);
    
    const matchesRole = roleFilter === 'all' ? true : admin.role === roleFilter;
    const matchesStatus = statusFilter === 'all' ? true : admin.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Handle Admin Selection
  const handleSelectAdmin = (admin: User) => {
    setSelectedAdmin(admin);
    const permProfile = permissionsList.find(p => p.id === admin.id);
    if (permProfile) {
      setActivePermissions(JSON.parse(JSON.stringify(permProfile.permissions)));
    } else {
      setActivePermissions(dbService.getDefaultPermissions(admin.role));
    }
    // Reset forms
    setTempError('');
    setTempSuccess('');
  };

  // Toggle specific checkbox permission
  const handleTogglePermission = async (moduleName: string, actionName: string) => {
    if (!selectedAdmin || !activePermissions) return;

    const oldPerm = JSON.parse(JSON.stringify(activePermissions));
    const newPerms = { ...activePermissions };
    if (!newPerms[moduleName]) {
      newPerms[moduleName] = {};
    }
    newPerms[moduleName][actionName] = !newPerms[moduleName][actionName];
    
    setActivePermissions(newPerms);

    // Save automatically
    await dbService.updateAdminPermissions(selectedAdmin.id, newPerms);
    
    // Log detailed audit log
    await dbService.createDetailedAuditLog({
      actor_id: user.id,
      actor_name: user.name,
      action_type: newPerms[moduleName][actionName] ? 'permission_granted' : 'permission_removed',
      target_user_id: selectedAdmin.id,
      target_user_name: selectedAdmin.name,
      module: moduleName,
      permission: actionName,
      old_value: !!oldPerm[moduleName]?.[actionName],
      new_value: newPerms[moduleName][actionName],
      ip_address: '127.0.0.1'
    });

    // Reload list state quietly
    const updatedPerms = await dbService.getAdminPermissionsList();
    setPermissionsList(updatedPerms);
  };

  // One-Click Template Application
  const handleApplyTemplate = async (templateId: string) => {
    if (!selectedAdmin) return;
    const targetTpl = templates.find(t => t.id === templateId);
    if (!targetTpl) return;

    const oldPerm = activePermissions ? JSON.parse(JSON.stringify(activePermissions)) : {};
    const basePerms = dbService.getDefaultPermissions(selectedAdmin.role);
    
    // Merge standard structure with template definitions to maintain integrity
    const mergedPerms = {
      ...basePerms,
      ...targetTpl.permissions
    };

    setActivePermissions(mergedPerms);
    await dbService.updateAdminPermissions(selectedAdmin.id, mergedPerms);

    await dbService.createDetailedAuditLog({
      actor_id: user.id,
      actor_name: user.name,
      action_type: 'role_changed',
      target_user_id: selectedAdmin.id,
      target_user_name: selectedAdmin.name,
      module: 'ALL',
      permission: `Applied Template: ${targetTpl.name}`,
      old_value: oldPerm,
      new_value: mergedPerms,
      ip_address: '127.0.0.1'
    });

    // Refresh states
    const updatedPerms = await dbService.getAdminPermissionsList();
    setPermissionsList(updatedPerms);
    alert(`Successfully applied permission template "${targetTpl.name}" to ${selectedAdmin.name}.`);
  };

  // Copy Permissions From another Admin
  const handleCopyPermissionsFrom = async (sourceAdminId: string) => {
    if (!selectedAdmin || !sourceAdminId) return;
    const sourcePerm = permissionsList.find(p => p.id === sourceAdminId);
    if (!sourcePerm) return;

    const oldPerm = activePermissions ? JSON.parse(JSON.stringify(activePermissions)) : {};
    const clonedPerms = JSON.parse(JSON.stringify(sourcePerm.permissions));

    setActivePermissions(clonedPerms);
    await dbService.updateAdminPermissions(selectedAdmin.id, clonedPerms);

    await dbService.createDetailedAuditLog({
      actor_id: user.id,
      actor_name: user.name,
      action_type: 'permissions_copied',
      target_user_id: selectedAdmin.id,
      target_user_name: selectedAdmin.name,
      module: 'ALL',
      permission: `Copied from Admin: ${sourcePerm.name}`,
      old_value: oldPerm,
      new_value: clonedPerms,
      ip_address: '127.0.0.1'
    });

    const updatedPerms = await dbService.getAdminPermissionsList();
    setPermissionsList(updatedPerms);
    alert(`Successfully cloned all access permission parameters from ${sourcePerm.name} into ${selectedAdmin.name}'s profile.`);
  };

  // Save current permissions as a reusable Template
  const handleSaveAsTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setTplError('');
    if (!tplName.trim()) return setTplError('Please specify a template name.');
    if (!activePermissions) return setTplError('No active permissions found to export.');

    try {
      await dbService.createPermissionTemplate({
        name: tplName.trim(),
        description: tplDesc.trim(),
        permissions: activePermissions
      });
      
      setTplName('');
      setTplDesc('');
      setShowSaveTplModal(false);
      
      // Reload lists
      const updatedTpls = await dbService.getPermissionTemplates();
      setTemplates(updatedTpls);
      alert('Custom permission template successfully registered in system database.');
    } catch (err: any) {
      setTplError(err.message || 'Error saving template.');
    }
  };

  // Create a Custom Role Definition
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleError('');
    if (!roleName.trim()) return setRoleError('Please enter a role name.');

    try {
      // Create a default sub-admin blueprint
      const defaultBlueprint = dbService.getDefaultPermissions('sub_admin');
      await dbService.createCustomRole({
        name: roleName.trim(),
        description: roleDesc.trim(),
        permissions: defaultBlueprint
      });

      setRoleName('');
      setRoleDesc('');
      setShowCreateRoleModal(false);

      const updatedRoles = await dbService.getCustomRoles();
      setCustomRoles(updatedRoles);
      alert('Custom role successfully provisioned.');
    } catch (err: any) {
      setRoleError(err.message || 'Error provisioning custom role.');
    }
  };

  // Delete Custom Template
  const handleDeleteTemplate = async (tplId: string) => {
    const isSuperAdmin = user?.role === 'super_admin';
    if (!isSuperAdmin) {
      if (!confirm('Are you sure you want to delete this custom template?')) return;
    }
    try {
      await dbService.deletePermissionTemplate(tplId);
      const updated = await dbService.getPermissionTemplates();
      setTemplates(updated);
    } catch (err: any) {
      alert(err.message || 'Error deleting template.');
    }
  };

  // Delete Custom Role
  const handleDeleteRole = async (roleId: string) => {
    const isSuperAdmin = user?.role === 'super_admin';
    if (!isSuperAdmin) {
      if (!confirm('Are you sure you want to delete this custom role?')) return;
    }
    try {
      await dbService.deleteCustomRole(roleId);
      const updated = await dbService.getCustomRoles();
      setCustomRoles(updated);
    } catch (err: any) {
      alert(err.message || 'Error deleting custom role.');
    }
  };

  // Grant Temporary Access
  const handleGrantTemporaryAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setTempError('');
    setTempSuccess('');

    if (!selectedAdmin) return setTempError('No administrator selected.');
    if (!tempModule) return setTempError('Please select a target module.');
    if (!tempAction) return setTempError('Please select a specific action.');

    let expiryDate = new Date();
    if (tempDuration === '1_hour') {
      expiryDate.setHours(expiryDate.getHours() + 1);
    } else if (tempDuration === '1_day') {
      expiryDate.setDate(expiryDate.getDate() + 1);
    } else if (tempDuration === '7_days') {
      expiryDate.setDate(expiryDate.getDate() + 7);
    } else if (tempDuration === '30_days') {
      expiryDate.setDate(expiryDate.getDate() + 30);
    } else {
      if (!tempCustomDate) return setTempError('Please select a valid custom expiration date.');
      expiryDate = new Date(tempCustomDate);
      if (expiryDate <= new Date()) return setTempError('Expiration date must be in the future.');
    }

    try {
      await dbService.grantTemporaryPermission({
        user_id: selectedAdmin.id,
        module: tempModule,
        action: tempAction,
        granted_by: user.id,
        granted_by_name: user.name,
        duration_type: tempDuration,
        expires_at: expiryDate.toISOString()
      });

      setTempSuccess(`Successfully issued temporary pass for ${tempModule}.${tempAction} until ${expiryDate.toLocaleString()}`);
      
      // Reload systems
      await loadAllData();
    } catch (err: any) {
      setTempError(err.message || 'Error occurred during temporary grant.');
    }
  };

  // Group modules for cleaner representation in matrix UI
  const moduleGroups = {
    core: {
      title: '🎛️ Core Control & Statistics',
      modules: [
        { key: 'dashboard', label: 'Dashboard Module', actions: ['view_dashboard'] },
        { key: 'admin_management', label: 'Admin Management', actions: ['view_admins', 'create_admin', 'edit_admin', 'delete_admin', 'reset_password', 'disable_account', 'enable_account', 'assign_permissions'] },
        { key: 'role_access_management', label: 'Role & Access Rules', actions: ['view_roles', 'manage_roles', 'edit_permissions', 'create_templates', 'apply_templates', 'manage_temporary_access', 'view_audit_trail'] }
      ]
    },
    content: {
      title: '📁 Educational Products & Plans',
      modules: [
        { key: 'free_pdfs', label: 'Free PDF Guides', actions: ['view', 'upload', 'edit', 'delete', 'publish', 'feature'] },
        { key: 'paid_pdfs', label: 'Paid Premium PDFs', actions: ['view', 'upload', 'edit', 'delete', 'publish', 'feature'] },
        { key: 'pdf_bundles', label: 'PDF Bundles Packages', actions: ['view', 'create', 'edit', 'delete', 'publish', 'feature'] },
        { key: 'counselling_plans', label: 'Counselling Services', actions: ['view', 'add', 'edit', 'delete', 'publish', 'feature'] }
      ]
    },
    media: {
      title: '📺 External Portals & Inquiries',
      modules: [
        { key: 'youtube_management', label: 'YouTube Integration', actions: ['view_videos', 'add_videos', 'edit_videos', 'delete_videos', 'publish_videos', 'feature_videos', 'change_channel_info', 'change_homepage_button', 'manage_playlist', 'manage_shorts'] },
        { key: 'booking_requests', label: 'Counseling Bookings', actions: ['view', 'update_status', 'export', 'delete'] },
        { key: 'message_enquiries', label: 'Contact Inquiries', actions: ['view', 'reply', 'close', 'delete'] },
        { key: 'notification_management', label: 'Notification logs', actions: ['view_notifications', 'create_notification', 'edit_notification', 'delete_notification', 'send_notification'] }
      ]
    },
    admin: {
      title: '🌐 Public Site CMS & SEO',
      modules: [
        { key: 'website_management', label: 'CMS Layout Sections', actions: ['view_website', 'edit_website', 'manage_homepage', 'manage_hero_banner', 'manage_footer', 'manage_about', 'manage_contact', 'manage_quick_links', 'manage_branding', 'manage_seo', 'publish_website'] },
        { key: 'website_settings', label: 'Website Global config', actions: ['view', 'edit', 'publish'] },
        { key: 'social_media', label: 'Social Platform Links', actions: ['view', 'edit', 'manage_links', 'toggle_visibility'] },
        { key: 'announcements', label: 'Scrolling Flash Alerts', actions: ['view', 'create', 'edit', 'delete', 'publish', 'toggle_active'] },
        { key: 'approval_workflow', label: 'Security Approval Flow', actions: ['view_requests', 'approve_requests', 'reject_requests', 'publish_requests', 'configure_workflow', 'view_history'] }
      ]
    },
    system: {
      title: '⚙️ Deep System Infrastructure Tools',
      modules: [
        { key: 'advanced_settings', label: 'Advanced Core System', actions: ['view', 'edit'] },
        { key: 'analytics', label: 'Traffic & Revenue Analytics', actions: ['view_dashboard', 'view_traffic', 'view_sales', 'export_analytics', 'configure_tracking'] },
        { key: 'reports', label: 'Dynamic Reports Portal', actions: ['view', 'export_csv', 'export_excel', 'print'] },
        { key: 'storage', label: 'File Cloud Storage', actions: ['view_files', 'upload_files', 'delete_files', 'configure_buckets'] },
        { key: 'database_tools', label: 'SQL & Database Engine', actions: ['view_schema', 'run_migrations', 'database_backup', 'database_restore', 'execute_query'] },
        { key: 'system_information', label: 'Hardware/VM telemetry', actions: ['view_status', 'view_server_logs', 'view_versions'] },
        { key: 'activity_logs', label: 'System Audit Logs', actions: ['view_logs', 'export_logs', 'clear_logs'] },
        { key: 'feature_flags', label: 'Microservice toggles', actions: ['view_flags', 'toggle_flags', 'create_flags', 'delete_flags'] },
        { key: 'maintenance_mode', label: 'Maintenance Gates', actions: ['view_status', 'toggle_maintenance', 'configure_message', 'bypass_maintenance'] },
        { key: 'backup_restore', label: 'Backups & Replication', actions: ['view_backups', 'create_backup', 'restore_backup', 'delete_backup', 'schedule_backups'] },
        { key: 'email_settings', label: 'Email SMTP Servers', actions: ['view_config', 'edit_config', 'send_test_email', 'toggle_notifications'] },
        { key: 'whatsapp_settings', label: 'WhatsApp API Gateways', actions: ['view_config', 'edit_config', 'send_test_whatsapp', 'toggle_whatsapp_notifications'] }
      ]
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-black font-display text-slate-900 flex items-center space-x-2">
            <span>🔐</span>
            <span>Role & Access Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic RBAC security console. Map module permissions, issue self-expiring temporary keys, compile custom templates, and analyze detailed logs.
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setShowCreateRoleModal(true)}
            className="px-4 py-2 text-xs font-bold rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
          >
            + Provision Custom Role
          </button>
          <button
            onClick={() => setShowSaveTplModal(true)}
            disabled={!selectedAdmin}
            className={`px-4 py-2 text-xs font-bold rounded-full transition flex items-center space-x-1.5 ${
              selectedAdmin 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Setup as Template</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => { setActiveTab('users'); setSelectedAdmin(null); }}
          className={`px-5 py-3 text-xs sm:text-sm font-bold transition flex items-center space-x-2 border-b-2 -mb-px cursor-pointer ${
            activeTab === 'users' ? 'border-blue-600 text-blue-700 font-extrabold' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Administrators Matrix</span>
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`px-5 py-3 text-xs sm:text-sm font-bold transition flex items-center space-x-2 border-b-2 -mb-px cursor-pointer ${
            activeTab === 'templates' ? 'border-blue-600 text-blue-700 font-extrabold' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Clipboard className="h-4 w-4" />
          <span>Roles & Templates</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-5 py-3 text-xs sm:text-sm font-bold transition flex items-center space-x-2 border-b-2 -mb-px cursor-pointer ${
            activeTab === 'audit' ? 'border-blue-600 text-blue-700 font-extrabold' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <History className="h-4 w-4" />
          <span>Security Audit Trails</span>
        </button>
      </div>

      {/* TAB 1: ADMINISTRATORS MATRIX */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left panel: Admin roster list (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-3xs space-y-4">
              
              {/* Search and filters */}
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50/50 focus:outline-none focus:border-blue-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center space-x-1">
                    <Filter className="h-3 w-3 text-gray-400" />
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg p-1.5 text-[11px] bg-gray-50 focus:outline-none text-gray-600 font-semibold"
                    >
                      <option value="all">All Roles</option>
                      <option value="super_admin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="sub_admin">Sub Admin</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-1">
                    <Filter className="h-3 w-3 text-gray-400" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg p-1.5 text-[11px] bg-gray-50 focus:outline-none text-gray-600 font-semibold"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="disabled">Disabled</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Roster list */}
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {filteredAdmins.length > 0 ? (
                  filteredAdmins.map((admin) => {
                    const isSelected = selectedAdmin?.id === admin.id;
                    return (
                      <div
                        key={admin.id}
                        onClick={() => handleSelectAdmin(admin)}
                        className={`p-3.5 rounded-2xl cursor-pointer transition border text-left flex items-center justify-between ${
                          isSelected 
                            ? 'bg-blue-50/80 border-blue-200 ring-2 ring-blue-100' 
                            : 'bg-white hover:bg-slate-50 border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs ${
                            admin.role === 'super_admin' ? 'bg-amber-100 text-amber-800' :
                            admin.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {admin.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </div>

                          <div>
                            <p className="text-xs sm:text-sm font-black text-slate-900">{admin.name}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{admin.email}</p>
                            
                            <div className="flex items-center space-x-1.5 mt-1">
                              <span className={`text-[8px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded ${
                                admin.role === 'super_admin' ? 'bg-amber-100 text-amber-900 border border-amber-200' :
                                admin.role === 'admin' ? 'bg-blue-100 text-blue-900 border border-blue-200' : 'bg-slate-100 text-slate-800'
                              }`}>
                                {admin.role.replace('_', ' ')}
                              </span>

                              {admin.status === 'disabled' && (
                                <span className="text-[8px] font-black tracking-wider bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded uppercase font-mono">
                                  Disabled
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <ArrowRight className={`h-4 w-4 transition ${isSelected ? 'text-blue-600 translate-x-1' : 'text-gray-300'}`} />
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12 text-gray-400 text-xs">
                    No administrator profiles found matching selection.
                  </div>
                )}
              </div>

            </div>

            {/* Quick Helper Widget */}
            <div className="bg-amber-50/70 border border-amber-100 rounded-3xl p-4 text-xs text-amber-800 space-y-2">
              <div className="flex items-center space-x-1.5 font-bold">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <span>Super Admin Lock Protection</span>
              </div>
              <p className="leading-relaxed text-gray-600">
                The absolute Super Admin account <strong>Sagar Sir</strong> cannot have permissions altered, account disabled, password compromised, or system-level modules locked. This is hard-coded inside the PostgreSQL RLS security gate.
              </p>
            </div>
          </div>

          {/* Right panel: Active Matrix details (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-4">
            {selectedAdmin ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-5 sm:p-6 shadow-3xs space-y-6 text-left">
                
                {/* Selected header with dynamic tools */}
                <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center space-x-1.5">
                      <UserCheck className="h-5 w-5 text-blue-600" />
                      <span>{selectedAdmin.name}</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                      Target UID: {selectedAdmin.id}
                    </p>
                  </div>

                  {/* Templates and copy tool */}
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    {/* Copy/Clone dropdown */}
                    <select
                      onChange={(e) => handleCopyPermissionsFrom(e.target.value)}
                      value=""
                      className="border border-slate-200 rounded-full px-3 py-1.5 text-[10px] bg-slate-50 hover:bg-slate-100 focus:outline-none font-bold text-slate-700 cursor-pointer"
                    >
                      <option value="" disabled>Clone permissions from...</option>
                      {admins.filter(a => a.id !== selectedAdmin.id).map(a => (
                        <option key={a.id} value={a.id}>{a.name} ({a.role.replace('_', ' ')})</option>
                      ))}
                    </select>

                    {/* Template quick apply */}
                    <select
                      onChange={(e) => handleApplyTemplate(e.target.value)}
                      value=""
                      className="border border-blue-200 rounded-full px-3 py-1.5 text-[10px] bg-blue-50/50 hover:bg-blue-50 text-blue-800 focus:outline-none font-bold cursor-pointer"
                    >
                      <option value="" disabled>Apply template setup...</option>
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ACTIVE TEMPORARY ACCESS LISTS */}
                {tempPermissions.filter(tp => tp.user_id === selectedAdmin.id).length > 0 && (
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4.5 space-y-2">
                    <h4 className="text-[11px] font-black text-blue-900 uppercase tracking-wider flex items-center space-x-1">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Active Temporary Access Tokens ({tempPermissions.filter(tp => tp.user_id === selectedAdmin.id).length})</span>
                    </h4>
                    
                    <div className="space-y-1.5">
                      {tempPermissions.filter(tp => tp.user_id === selectedAdmin.id).map(tp => (
                        <div key={tp.id} className="flex justify-between items-center text-xs bg-white border border-blue-50 p-2 rounded-xl">
                          <span className="font-bold text-slate-800">
                            🛡️ {tp.module} <span className="text-blue-600 font-mono">({tp.action})</span>
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Expires: {new Date(tp.expires_at).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* THE 29-MODULE DETAILED PERMISSION EDITOR MATRIX */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">
                      🛠️ MODULE-BASED PERMISSION RULES ({Object.values(moduleGroups).reduce((acc, curr) => acc + curr.modules.length, 0)} Modules)
                    </h4>
                    <span className="text-[9px] bg-slate-900 text-white px-2 py-0.5 rounded font-mono font-bold">
                      AUTO-SAVE ACTIVE
                    </span>
                  </div>

                  {selectedAdmin.role === 'super_admin' ? (
                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center space-y-1">
                      <ShieldCheck className="h-8 w-8 text-amber-600 mx-auto" />
                      <h5 className="text-xs font-bold text-amber-800">Super Administrator Absolute Bypass</h5>
                      <p className="text-[11px] text-gray-600 max-w-sm mx-auto leading-relaxed">
                        This user holds the <strong>Super Admin</strong> role level. All security gate, draft publication, database manipulation, and role control checks are bypassed by default.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {Object.entries(moduleGroups).map(([groupKey, group]) => {
                        const isExpanded = expandedGroups[groupKey];
                        return (
                          <div key={groupKey} className="border border-gray-150 rounded-2xl overflow-hidden bg-gray-50/20">
                            
                            {/* Group Header */}
                            <button
                              onClick={() => toggleGroup(groupKey)}
                              className="w-full flex items-center justify-between px-4 py-3 bg-slate-100 hover:bg-slate-200/80 transition text-left cursor-pointer"
                            >
                              <span className="text-xs font-extrabold text-slate-800">{group.title}</span>
                              {isExpanded ? <ChevronDown className="h-4 w-4 text-slate-600" /> : <ChevronRight className="h-4 w-4 text-slate-600" />}
                            </button>

                            {/* Group Content */}
                            {isExpanded && (
                              <div className="divide-y divide-gray-100 bg-white">
                                {group.modules.map(mod => {
                                  return (
                                    <div key={mod.key} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/30 transition">
                                      <div className="space-y-0.5">
                                        <p className="text-xs font-extrabold text-slate-900">{mod.label}</p>
                                        <span className="text-[9px] text-gray-400 font-mono">Module key: {mod.key}</span>
                                      </div>

                                      {/* Action list checkboxes */}
                                      <div className="flex flex-wrap gap-2">
                                        {mod.actions.map(action => {
                                          const isGranted = !!activePermissions?.[mod.key]?.[action];
                                          return (
                                            <button
                                              key={action}
                                              onClick={() => handleTogglePermission(mod.key, action)}
                                              className={`px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition border cursor-pointer ${
                                                isGranted 
                                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                                  : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                                              }`}
                                              title={`Click to toggle ${action}`}
                                            >
                                              {action.replace('_', ' ')}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* TEMPORARY PASS GENERATOR FORM */}
                {selectedAdmin.role !== 'super_admin' && (
                  <div className="border-t border-gray-100 pt-5 space-y-4 text-left">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="h-4.5 w-4.5 text-blue-600" />
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">
                        ⌛ Grant Temporary Access Key
                      </h4>
                    </div>

                    <form onSubmit={handleGrantTemporaryAccess} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3.5">
                      {tempError && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-700 p-2.5 rounded-lg text-[11px] font-semibold">
                          ⚠️ {tempError}
                        </div>
                      )}
                      {tempSuccess && (
                        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-2.5 rounded-lg text-[11px] font-semibold">
                          ✅ {tempSuccess}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Target Module</label>
                          <select
                            value={tempModule}
                            onChange={(e) => {
                              setTempModule(e.target.value);
                              setTempAction('');
                            }}
                            className="w-full border border-gray-200 rounded-lg p-1.5 text-xs bg-white focus:outline-none text-slate-700 font-bold"
                          >
                            <option value="">-- Choose Module --</option>
                            {Object.values(moduleGroups).flatMap(g => g.modules).map(m => (
                              <option key={m.key} value={m.key}>{m.label}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Action Privilege</label>
                          <select
                            value={tempAction}
                            onChange={(e) => setTempAction(e.target.value)}
                            disabled={!tempModule}
                            className="w-full border border-gray-200 rounded-lg p-1.5 text-xs bg-white focus:outline-none text-slate-700 font-bold disabled:bg-gray-100 disabled:cursor-not-allowed"
                          >
                            <option value="">-- Choose Action --</option>
                            {tempModule && Object.values(moduleGroups)
                              .flatMap(g => g.modules)
                              .find(m => m.key === tempModule)
                              ?.actions.map(act => (
                                <option key={act} value={act}>{act.replace('_', ' ')}</option>
                              ))
                            }
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Active Duration</label>
                          <select
                            value={tempDuration}
                            onChange={(e) => setTempDuration(e.target.value as any)}
                            className="w-full border border-gray-200 rounded-lg p-1.5 text-xs bg-white focus:outline-none text-slate-700 font-bold"
                          >
                            <option value="1_hour">1 Hour (Burst Access)</option>
                            <option value="1_day">1 Day (Shift Support)</option>
                            <option value="7_days">7 Days (Weekly Cover)</option>
                            <option value="30_days">30 Days (Monthly Sub)</option>
                            <option value="custom">Custom Expiration Date</option>
                          </select>
                        </div>
                      </div>

                      {tempDuration === 'custom' && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Custom Expiration Date & Time</label>
                          <input
                            type="datetime-local"
                            value={tempCustomDate}
                            onChange={(e) => setTempCustomDate(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg p-1.5 text-xs bg-white focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                        >
                          ⚡ Grant Temporary Pass
                        </button>
                      </div>

                    </form>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-gray-200 rounded-3xl py-24 text-center text-gray-400 space-y-3">
                <Shield className="h-10 w-10 mx-auto text-gray-300" />
                <div className="space-y-1 max-w-xs mx-auto">
                  <p className="font-bold text-sm text-slate-700">No Administrator Selected</p>
                  <p className="text-xs text-gray-400 leading-normal">
                    Select an active administrator account from the roster list to audit, configure, or revoke their module-wise permission matrix.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: ROLES & TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start text-left">
          
          {/* Custom Templates */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex justify-between items-center border-b border-gray-150 pb-2">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-1">
                <Clipboard className="h-4.5 w-4.5 text-blue-600" />
                <span>Permission Blueprint Templates</span>
              </h3>
              <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono font-bold">REUSABLE</span>
            </div>

            <div className="space-y-3">
              {templates.map(tpl => {
                const isSystem = tpl.id.startsWith('tpl_read_') || tpl.id.startsWith('tpl_content_') || tpl.id.startsWith('tpl_publisher') || tpl.id.startsWith('tpl_moderator');
                return (
                  <div key={tpl.id} className="p-4 bg-slate-50/55 rounded-2xl border border-gray-100 flex justify-between items-start">
                    <div className="space-y-1 max-w-[80%]">
                      <div className="flex items-center space-x-1.5">
                        <p className="text-xs font-black text-slate-800">{tpl.name}</p>
                        {isSystem ? (
                          <span className="text-[8px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">SYSTEM</span>
                        ) : (
                          <span className="text-[8px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-bold">CUSTOM</span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 leading-relaxed font-semibold">{tpl.description}</p>
                      
                      {/* Show visual count of granted items */}
                      <p className="text-[9px] text-blue-600 font-bold font-mono">
                        Mapped Modules: {Object.keys(tpl.permissions).length}
                      </p>
                    </div>

                    {!isSystem && (
                      <button
                        onClick={() => handleDeleteTemplate(tpl.id)}
                        className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition"
                        title="Delete custom blueprint"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Roles */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex justify-between items-center border-b border-gray-150 pb-2">
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-1">
                <Shield className="h-4.5 w-4.5 text-blue-600" />
                <span>Authority Role Levels</span>
              </h3>
              <span className="text-[9px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-mono font-bold">SYSTEM ROLES</span>
            </div>

            <div className="space-y-3">
              {customRoles.map(role => (
                <div key={role.id} className="p-4 bg-slate-50/55 rounded-2xl border border-gray-100 flex justify-between items-start">
                  <div className="space-y-1 max-w-[80%]">
                    <div className="flex items-center space-x-1.5">
                      <p className="text-xs font-black text-slate-800">{role.name}</p>
                      {role.is_system ? (
                        <span className="text-[8px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">PROTECTED</span>
                      ) : (
                        <span className="text-[8px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-bold">CUSTOM CREATED</span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-semibold">{role.description}</p>
                    <p className="text-[9px] text-gray-400 font-mono font-bold">
                      Created: {new Date(role.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {!role.is_system && (
                    <button
                      onClick={() => handleDeleteRole(role.id)}
                      className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition"
                      title="Delete Custom Role"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: AUDIT TRAILS */}
      {activeTab === 'audit' && (
        <div className="bg-white border border-gray-100 rounded-3xl p-5 sm:p-6 shadow-3xs space-y-4 text-left">
          
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-1.5">
                <History className="h-4.5 w-4.5 text-blue-600" />
                <span>Administrative Access Security Logs</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Full cryptographic history of administrative permissions modified, templates applied, and temporal gates issued.
              </p>
            </div>
            
            <button
              onClick={async () => {
                localStorage.removeItem('rxmed_detailed_audit_logs');
                await loadAllData();
              }}
              className="px-3 py-1.5 text-[10px] font-bold border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 transition rounded-full cursor-pointer"
            >
              Clear Logs
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full border-collapse text-xs">
              <thead className="bg-slate-900 text-slate-200 uppercase font-mono tracking-wider text-[9px]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Security Actor</th>
                  <th className="px-4 py-3">Event Type</th>
                  <th className="px-4 py-3">Target Admin</th>
                  <th className="px-4 py-3">Module Context</th>
                  <th className="px-4 py-3">Change parameters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {auditLogs.length > 0 ? (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 whitespace-nowrap text-gray-400 font-mono font-semibold">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                        {log.actor_name}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                          log.action_type === 'permission_granted' ? 'bg-emerald-50 text-emerald-800' :
                          log.action_type === 'permission_removed' ? 'bg-rose-50 text-rose-800' :
                          log.action_type === 'temporary_granted' ? 'bg-blue-50 text-blue-800 animate-pulse' :
                          log.action_type === 'temporary_expired' ? 'bg-purple-50 text-purple-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {log.action_type.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-bold text-slate-700 whitespace-nowrap">
                        {log.target_user_name}
                      </td>

                      <td className="px-4 py-3.5 text-blue-700 font-mono font-black uppercase whitespace-nowrap">
                        {log.module}
                      </td>

                      <td className="px-4 py-3.5 text-slate-600 max-w-xs truncate">
                        {log.action_type.includes('temporary') ? (
                          <span>Token: <strong className="font-mono">{log.permission}</strong> (IP: {log.ip_address})</span>
                        ) : log.action_type.includes('template') || log.action_type === 'role_changed' ? (
                          <span>{log.permission}</span>
                        ) : (
                          <span>Set <strong>{log.permission}</strong> to <strong className="text-slate-800">{String(log.new_value)}</strong></span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400 font-medium">
                      No permission modifications logged in this active session.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* SAVE TEMPLATE MODAL */}
      {showSaveTplModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveAsTemplate} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-xl text-left">
            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded">
                Blueprints Creator
              </span>
              <h3 className="font-extrabold text-slate-950 text-base mt-2">Save Permission Template</h3>
              <p className="text-xs text-slate-500">This saves {selectedAdmin?.name}'s current module-wise config as a template.</p>
            </div>

            {tplError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-2 rounded-lg text-xs font-semibold">
                ⚠️ {tplError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Template Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Regional Support Officer"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Description / Scope of Work</label>
              <textarea
                placeholder="Scope description for this customized role setting"
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none resize-none font-semibold text-slate-700"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveTplModal(false)}
                className="flex-1 py-2 border border-slate-200 rounded-xl text-slate-600 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Publish Blueprint
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE CUSTOM ROLE MODAL */}
      {showCreateRoleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateRole} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-xl text-left">
            <div className="border-b border-gray-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded">
                Role Provisions
              </span>
              <h3 className="font-extrabold text-slate-950 text-base mt-2">Create Custom Role Definition</h3>
              <p className="text-xs text-slate-500">Create a new customizable security role to assign to admin partners.</p>
            </div>

            {roleError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-2 rounded-lg text-xs font-semibold">
                ⚠️ {roleError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Role Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Counselor Moderator"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Role Description</label>
              <textarea
                placeholder="Scope boundaries of this user role level"
                value={roleDesc}
                onChange={(e) => setRoleDesc(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none resize-none font-semibold text-slate-700"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateRoleModal(false)}
                className="flex-1 py-2 border border-slate-200 rounded-xl text-slate-600 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Provision Role
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
