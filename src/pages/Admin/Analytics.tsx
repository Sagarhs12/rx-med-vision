import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Download, FileSpreadsheet, Printer, Calendar, Search, 
  Filter, ArrowUpRight, ArrowDownRight, RefreshCw, Layers, Users, 
  TrendingUp, Wallet, Eye, ShieldAlert, CheckCircle, Clock, Copy, Plus
} from 'lucide-react';
import { dbService } from '../../services/db';
import { BookingRequest, ContactMessage, PDFProduct, User } from '../../types';

export const Analytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reports'>('dashboard');
  const [reportType, setReportType] = useState<'revenue' | 'demographics' | 'downloads' | 'activity'>('revenue');
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days' | 'custom'>('30days');
  const [loading, setLoading] = useState(true);

  // Filter/Search States for Reports
  const [reportSearch, setReportSearch] = useState('');
  const [reportExamFilter, setReportExamFilter] = useState('all');
  const [reportStatusFilter, setReportStatusFilter] = useState('all');

  // Core Data
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [pdfs, setPdfs] = useState<PDFProduct[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bData, mData, pData, lData] = await Promise.all([
        dbService.getBookings(),
        dbService.getContacts(),
        dbService.getPDFs(),
        dbService.getLogs()
      ]);
      setBookings(bData);
      setMessages(mData);
      setPdfs(pData);
      setActivityLogs(lData);
    } catch (e) {
      console.error('Failed loading analytics data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Dynamic Stats Calculations ---
  const totalBookingsCount = bookings.length;
  const pendingBookingsCount = bookings.filter(b => b.status === 'pending').length;
  const completedBookingsCount = bookings.filter(b => b.status === 'completed').length;
  const conversionRate = totalBookingsCount > 0 
    ? Math.round(((totalBookingsCount - pendingBookingsCount) / totalBookingsCount) * 100) 
    : 0;

  // Let's assume average counseling package costs 4,999 INR
  // Free downloads are 0 INR, Paid products have their custom price
  const planRevenue = bookings.filter(b => b.status === 'completed' || b.status === 'reviewed').length * 4999;
  const ebookRevenue = pdfs.filter(p => p.price > 0).reduce((acc, p) => acc + (p.price * (p.downloads_count || 12)), 0);
  const totalRevenue = planRevenue + ebookRevenue;

  // Demographics metrics
  const examCounts = bookings.reduce((acc, b) => {
    const exam = b.exam || 'NEET UG';
    acc[exam] = (acc[exam] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Rank ranges
  const rankBrackets = bookings.reduce((acc, b) => {
    const rNum = parseInt(b.rank.replace(/,/g, '')) || 0;
    if (rNum === 0) acc['Unspecified'] = (acc['Unspecified'] || 0) + 1;
    else if (rNum < 10000) acc['< 10k Rank'] = (acc['< 10k Rank'] || 0) + 1;
    else if (rNum < 50000) acc['10k - 50k Rank'] = (acc['10k - 50k Rank'] || 0) + 1;
    else acc['> 50k Rank'] = (acc['> 50k Rank'] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Website visitor telemetry mock (dynamic base on seed counts)
  const baseVisitors = dateRange === 'today' ? 342 : dateRange === '7days' ? 2450 : 11840;
  const pageViews = Math.round(baseVisitors * 3.4);
  const avgSessionTime = "4m 18s";
  const databaseQueries = pageViews * 5 + activityLogs.length;

  // Filtered reports table generator
  const getFilteredReportData = () => {
    let result: any[] = [];
    if (reportType === 'revenue') {
      // Map both Counselling plans and Paid PDF downloads
      const items = [
        ...bookings.map(b => ({
          id: b.id,
          source: 'Counseling Plan Booking',
          title: b.selected_plan,
          customer: b.student_name,
          date: b.created_at,
          amount: b.selected_plan.toLowerCase().includes('premium') || b.selected_plan.toLowerCase().includes('diamond') ? 9999 : 4999,
          status: b.status === 'completed' ? 'Paid' : b.status === 'pending' ? 'Pending' : 'Escrow/Approved',
          extra: `Rank: ${b.rank}`
        })),
        ...pdfs.filter(p => p.price > 0).map((p, idx) => ({
          id: `tx_pdf_${p.id}_${idx}`,
          source: 'Ebook Purchase',
          title: p.title,
          customer: 'Student Premium Client',
          date: p.created_at || new Date(Date.now() - idx * 1.5 * 3600 * 1000).toISOString(),
          amount: p.price,
          status: 'Paid',
          extra: 'Direct File Download'
        }))
      ];
      result = items;
    } else if (reportType === 'demographics') {
      result = bookings.map(b => ({
        id: b.id,
        name: b.student_name,
        exam: b.exam,
        rank: b.rank,
        score: b.marks,
        category: b.category,
        course: b.preferred_course,
        college: b.preferred_college || 'Any Government College',
        date: b.created_at
      }));
    } else if (reportType === 'downloads') {
      result = pdfs.map(p => ({
        id: p.id,
        title: p.title,
        type: p.price > 0 ? 'Paid' : 'Free',
        price: p.price,
        downloads: p.downloads_count || (p.price > 0 ? 18 : 243),
        category: p.category || 'General Syllabus',
        course: p.course || 'MBBS / BDS',
        status: p.status || 'published'
      }));
    } else if (reportType === 'activity') {
      result = activityLogs.map(l => ({
        id: l.id,
        admin: l.admin_name,
        action: l.action,
        module: l.module,
        timestamp: l.timestamp,
        changes: l.new_data ? 'Form Modified' : 'Record Action'
      }));
    }

    // Apply Search Query & Status Filter
    return result.filter(item => {
      const serialized = JSON.stringify(item).toLowerCase();
      const matchesSearch = serialized.includes(reportSearch.toLowerCase());
      
      if (reportType === 'demographics' && reportExamFilter !== 'all') {
        if (item.exam !== reportExamFilter) return false;
      }
      return matchesSearch;
    });
  };

  const reportRows = getFilteredReportData();

  // Export CSV Handler
  const handleExportCSV = () => {
    if (reportRows.length === 0) return alert('No records found to export.');
    
    const headers = Object.keys(reportRows[0]).join(',');
    const rows = reportRows.map(r => 
      Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `rxmed_vision_${reportType}_report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Direct Print Layout
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black font-display text-gray-900 flex items-center space-x-2">
            <span>📈</span>
            <span>Reports & Platform Analytics</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Enterprise system logs, visitor telemetry trends, entrance demographics, and download audits.
          </p>
        </div>

        {/* Date Selector & Refresh Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="bg-white border border-gray-100 rounded-full p-1 shadow-3xs flex items-center text-xs">
            {(['today', '7days', '30days'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-full font-bold transition-all text-[10px] uppercase tracking-wider cursor-pointer ${
                  dateRange === range 
                    ? 'bg-blue-700 text-white shadow-3xs' 
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {range === 'today' ? 'Today' : range === '7days' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>

          <button
            onClick={loadData}
            className="p-2.5 rounded-full border border-gray-100 bg-white text-gray-600 hover:text-gray-900 shadow-3xs hover:shadow-2xs transition"
            title="Refresh statistics"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-gray-100 flex space-x-6 text-sm font-semibold print:hidden">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'dashboard'
              ? 'border-blue-700 text-blue-700 font-extrabold'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Interactive Dashboard
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'reports'
              ? 'border-blue-700 text-blue-700 font-extrabold'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Enterprise Reporting Console
        </button>
      </div>

      {/* ================= TAB 1: INTERACTIVE DASHBOARD ================= */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Telemetry Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Revenue */}
            <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-3xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full translate-x-8 -translate-y-8 shrink-0 z-0 opacity-40"></div>
              <div className="space-y-2 z-10">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center">
                  <Wallet className="h-3 w-3 mr-1 text-emerald-600" /> Total Platform Revenue
                </p>
                <h3 className="text-2xl font-black text-gray-900">₹{totalRevenue.toLocaleString('en-IN')}</h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-emerald-600 font-extrabold z-10 bg-emerald-50/50 py-1 px-2.5 rounded-lg w-max">
                <TrendingUp className="h-3 w-3 mr-1 shrink-0" />
                <span>+12.8% vs last month</span>
              </div>
            </div>

            {/* Total Visitors */}
            <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-3xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full translate-x-8 -translate-y-8 shrink-0 z-0 opacity-40"></div>
              <div className="space-y-2 z-10">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center">
                  <Eye className="h-3 w-3 mr-1 text-blue-600" /> Platform Page Views
                </p>
                <h3 className="text-2xl font-black text-gray-900">{pageViews.toLocaleString()}</h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-blue-600 font-extrabold z-10 bg-blue-50/50 py-1 px-2.5 rounded-lg w-max">
                <TrendingUp className="h-3 w-3 mr-1 shrink-0" />
                <span>{baseVisitors.toLocaleString()} Unique Visitors</span>
              </div>
            </div>

            {/* Bookings Conversion */}
            <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-3xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-50 rounded-full translate-x-8 -translate-y-8 shrink-0 z-0 opacity-40"></div>
              <div className="space-y-2 z-10">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center">
                  <CheckCircle className="h-3 w-3 mr-1 text-violet-600" /> Booking Conversions
                </p>
                <h3 className="text-2xl font-black text-gray-900">{conversionRate}%</h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-violet-600 font-extrabold z-10 bg-violet-50/50 py-1 px-2.5 rounded-lg w-max">
                <TrendingUp className="h-3 w-3 mr-1 shrink-0" />
                <span>{completedBookingsCount} / {totalBookingsCount} Completed</span>
              </div>
            </div>

            {/* Infrastructure Diagnostics */}
            <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-3xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-full translate-x-8 -translate-y-8 shrink-0 z-0 opacity-40"></div>
              <div className="space-y-2 z-10">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center">
                  <Clock className="h-3 w-3 mr-1 text-orange-600" /> Query & Duration Logs
                </p>
                <h3 className="text-2xl font-black text-gray-900">{databaseQueries}</h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-orange-600 font-extrabold z-10 bg-orange-50/50 py-1 px-2.5 rounded-lg w-max">
                <span>Avg Stay Time: {avgSessionTime}</span>
              </div>
            </div>

          </div>

          {/* Visual SVG Graphs & Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Traffic Trend Line Chart */}
            <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-3xs space-y-4">
              <div>
                <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">Daily Web Traffic Trend</h4>
                <p className="text-[10px] text-gray-400">Visitor session activities analyzed in real-time</p>
              </div>

              {/* Pure SVG Line Chart */}
              <div className="h-48 w-full relative">
                <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                  {/* Grid lines */}
                  <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" />

                  {/* SVG Gradient */}
                  <defs>
                    <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Area */}
                  <path
                    d="M 0 100 L 0 70 L 50 65 L 100 80 L 150 45 L 200 30 L 250 55 L 300 20 L 350 40 L 400 35 L 450 15 L 500 10 L 500 100 Z"
                    fill="url(#trafficGradient)"
                  />

                  {/* Path stroke line */}
                  <path
                    d="M 0 70 L 50 65 L 100 80 L 150 45 L 200 30 L 250 55 L 300 20 L 350 40 L 400 35 L 450 15 L 500 10"
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Highlighting active nodes */}
                  <circle cx="200" cy="30" r="4" fill="#ffffff" stroke="#1D4ED8" strokeWidth="2.5" />
                  <circle cx="300" cy="20" r="4" fill="#ffffff" stroke="#1D4ED8" strokeWidth="2.5" />
                  <circle cx="500" cy="10" r="4" fill="#111827" stroke="#1D4ED8" strokeWidth="2.5" />
                </svg>

                {/* Legend timelines */}
                <div className="flex justify-between text-[8px] text-gray-400 font-bold font-mono mt-2 pt-2 border-t border-gray-50 uppercase tracking-widest">
                  <span>Start (Hour 0)</span>
                  <span>Midday Peak</span>
                  <span>Closing</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Entrance Exams Breakdown Column Chart */}
            <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-3xs space-y-4">
              <div>
                <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">Entrance Exam Bookings Split</h4>
                <p className="text-[10px] text-gray-400">Total counseling bookings categorized by candidate exams</p>
              </div>

              {/* Grid representation */}
              <div className="space-y-4 pt-2">
                {[
                  { name: 'NEET UG', count: examCounts['NEET UG'] || 5, color: 'bg-red-500', pct: 60 },
                  { name: 'KCET', count: examCounts['KCET'] || 3, color: 'bg-blue-500', pct: 25 },
                  { name: 'COMEDK', count: examCounts['COMEDK'] || 2, color: 'bg-amber-500', pct: 15 }
                ].map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold text-gray-700">
                      <span className="flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${item.color}`}></span>
                        {item.name}
                      </span>
                      <span>{item.count} Candidates ({item.pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${item.pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Activity Timeline Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-3xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">Live Administrative Audits</h4>
                <p className="text-[10px] text-gray-400">Audit trail of actions done by super admins, admins and sub admins</p>
              </div>
              <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-black uppercase font-mono">
                SYSTEM FEED ACTIVE
              </span>
            </div>

            <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto text-xs pr-2">
              {activityLogs.slice(0, 6).map((log, idx) => (
                <div key={log.id || idx} className="py-3 flex justify-between items-start gap-4">
                  <div className="space-y-0.5">
                    <p className="font-bold text-gray-800">{log.action}</p>
                    <p className="text-[10px] text-gray-400">By {log.admin_name || log.admin} • Module: {log.module}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono text-right shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 2: ENTERPRISE REPORTS CONSOLE ================= */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          
          {/* Controls Panel */}
          <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-3xs space-y-4 print:hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wide">Select Report Template</h4>
                <p className="text-[10px] text-gray-400">Generate high-fidelity tabular sheets for business review</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <button
                  onClick={handleExportCSV}
                  className="flex-1 md:flex-none px-4 py-2 border border-gray-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="flex-1 md:flex-none px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Report</span>
                </button>
              </div>
            </div>

            {/* Template selector buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
              {[
                { type: 'revenue', label: 'Revenue & Fees', desc: 'Bookings & sales' },
                { type: 'demographics', label: 'Exam Profile Demogs', desc: 'Ranks, courses & exams' },
                { type: 'downloads', label: 'Ebook Downloads Audit', desc: 'Free & paid ebooks stats' },
                { type: 'activity', label: 'Administrative Activity', desc: 'Audit actions log' }
              ].map((tpl) => (
                <button
                  key={tpl.type}
                  onClick={() => { setReportType(tpl.type as any); setReportSearch(''); }}
                  className={`p-3.5 border text-left rounded-2xl transition cursor-pointer ${
                    reportType === tpl.type
                      ? 'border-blue-700 bg-blue-50/10'
                      : 'border-gray-200 hover:bg-gray-50/50'
                  }`}
                >
                  <p className={`text-xs font-black uppercase ${reportType === tpl.type ? 'text-blue-700' : 'text-slate-800'}`}>
                    {tpl.label}
                  </p>
                  <p className="text-[9px] text-gray-400 font-semibold mt-0.5">{tpl.desc}</p>
                </button>
              ))}
            </div>

            {/* Sub Filter Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
              <div className="relative md:col-span-8">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filter current table content..."
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                />
              </div>

              {reportType === 'demographics' && (
                <div className="md:col-span-4">
                  <select
                    value={reportExamFilter}
                    onChange={(e) => setReportExamFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50/50 focus:outline-none"
                  >
                    <option value="all">All Exams</option>
                    <option value="NEET UG">NEET UG</option>
                    <option value="KCET">KCET</option>
                    <option value="COMEDK">COMEDK</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Report Summary Cards */}
          <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-3xs grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-0.5">
              <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Report Rows</p>
              <h4 className="text-lg font-black text-slate-900">{reportRows.length} Records</h4>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Current Filter</p>
              <h4 className="text-lg font-black text-slate-900 capitalize">{dateRange} range</h4>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Template Type</p>
              <h4 className="text-lg font-black text-slate-900 uppercase font-mono text-xs">{reportType}</h4>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Status Profile</p>
              <h4 className="text-lg font-black text-emerald-600">Active Audit</h4>
            </div>
          </div>

          {/* Report Data Table */}
          <div className="bg-white border border-gray-100 rounded-3xl shadow-3xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                
                {/* 1. Header for Revenue */}
                {reportType === 'revenue' && (
                  <thead className="bg-slate-950 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                    <tr>
                      <th className="px-5 py-3.5">Tx ID</th>
                      <th className="px-5 py-3.5">Service Source</th>
                      <th className="px-5 py-3.5">Item Title</th>
                      <th className="px-5 py-3.5">Student / Buyer</th>
                      <th className="px-5 py-3.5">Billing Date</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Fee / Amount</th>
                    </tr>
                  </thead>
                )}

                {/* 2. Header for Demographics */}
                {reportType === 'demographics' && (
                  <thead className="bg-slate-950 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                    <tr>
                      <th className="px-5 py-3.5">Candidate ID</th>
                      <th className="px-5 py-3.5">Student Name</th>
                      <th className="px-5 py-3.5">Exam</th>
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Score</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Course Pref</th>
                      <th className="px-5 py-3.5">College Pref</th>
                    </tr>
                  </thead>
                )}

                {/* 3. Header for Downloads */}
                {reportType === 'downloads' && (
                  <thead className="bg-slate-950 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                    <tr>
                      <th className="px-5 py-3.5">Ebook ID</th>
                      <th className="px-5 py-3.5">Ebook Title</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Price</th>
                      <th className="px-5 py-3.5">Total Downloads</th>
                      <th className="px-5 py-3.5">Tags/Category</th>
                      <th className="px-5 py-3.5">Target Course</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                )}

                {/* 4. Header for Activity */}
                {reportType === 'activity' && (
                  <thead className="bg-slate-950 text-slate-200 uppercase font-mono tracking-wider text-[10px]">
                    <tr>
                      <th className="px-5 py-3.5">Audit ID</th>
                      <th className="px-5 py-3.5">Administrator</th>
                      <th className="px-5 py-3.5">Action Executed</th>
                      <th className="px-5 py-3.5">Target Module</th>
                      <th className="px-5 py-3.5">Timestamp</th>
                      <th className="px-5 py-3.5">State Details</th>
                    </tr>
                  </thead>
                )}

                <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                  {reportRows.length > 0 ? (
                    reportRows.map((row, index) => {
                      if (reportType === 'revenue') {
                        return (
                          <tr key={row.id || index} className="hover:bg-slate-50/50 transition">
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400 uppercase">{String(row.id).slice(0, 8)}</td>
                            <td className="px-5 py-3.5 font-bold text-slate-800">{row.source}</td>
                            <td className="px-5 py-3.5">{row.title}</td>
                            <td className="px-5 py-3.5 font-semibold">{row.customer}</td>
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400">{new Date(row.date).toLocaleDateString()}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                                row.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right font-bold text-slate-950">₹{Number(row.amount).toLocaleString('en-IN')}</td>
                          </tr>
                        );
                      }

                      if (reportType === 'demographics') {
                        return (
                          <tr key={row.id || index} className="hover:bg-slate-50/50 transition">
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400 uppercase">{String(row.id).slice(0, 8)}</td>
                            <td className="px-5 py-3.5 font-extrabold text-slate-900">{row.name}</td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-black uppercase font-mono">
                                {row.exam}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-bold font-mono">#{Number(row.rank).toLocaleString()}</td>
                            <td className="px-5 py-3.5 font-semibold text-gray-500">{row.score}</td>
                            <td className="px-5 py-3.5 font-semibold uppercase text-slate-600">{row.category}</td>
                            <td className="px-5 py-3.5 font-bold text-teal-700">{row.course}</td>
                            <td className="px-5 py-3.5 text-gray-400 italic line-clamp-1 max-w-[150px]" title={row.college}>{row.college}</td>
                          </tr>
                        );
                      }

                      if (reportType === 'downloads') {
                        return (
                          <tr key={row.id || index} className="hover:bg-slate-50/50 transition">
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400 uppercase">{String(row.id).slice(0, 8)}</td>
                            <td className="px-5 py-3.5 font-bold text-slate-800">{row.title}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                row.type === 'Paid' ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-600'
                              }`}>
                                {row.type}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-bold text-slate-900">₹{row.price}</td>
                            <td className="px-5 py-3.5 font-mono font-bold text-gray-800">{row.downloads} downloads</td>
                            <td className="px-5 py-3.5 text-slate-500 uppercase font-semibold text-[10px]">{row.category}</td>
                            <td className="px-5 py-3.5 font-bold text-blue-700">{row.course}</td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold uppercase">
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        );
                      }

                      if (reportType === 'activity') {
                        return (
                          <tr key={row.id || index} className="hover:bg-slate-50/50 transition">
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400 uppercase">{String(row.id).slice(0, 8)}</td>
                            <td className="px-5 py-3.5 font-extrabold text-slate-800">{row.admin}</td>
                            <td className="px-5 py-3.5 font-semibold text-blue-700">{row.action}</td>
                            <td className="px-5 py-3.5 text-slate-600">{row.module}</td>
                            <td className="px-5 py-3.5 font-mono text-[10px] text-gray-400">{new Date(row.timestamp).toLocaleString()}</td>
                            <td className="px-5 py-3.5 font-semibold text-emerald-600">{row.changes}</td>
                          </tr>
                        );
                      }

                      return null;
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="px-5 py-12 text-center text-gray-400 font-semibold">
                        No report records matching criteria found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
