import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  PhoneCall,
  Search,
  RefreshCw,
  Eye,
  X,
  Upload,
  ArrowLeft,
  Copy,
  Check,
  Filter,
} from 'lucide-react';

const AdminEnrollmentPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'courses'

  // --- Requests State ---
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // --- Courses State ---
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseFormData, setCourseFormData] = useState({
    courseName: '',
    fee: '',
    shortDescription: '',
    instructions: 'Scan the UPI QR Code using GPay, PhonePe, or Paytm. Transfer the amount and enter your UTR / Transaction ID below.',
    upiId: '9443879989@ybl',
    qrCode: '',
    isActive: true,
  });

  const [savingCourse, setSavingCourse] = useState(false);

  useEffect(() => {
    fetchRequests();
    fetchCourses();
  }, []);

  // --- Fetch Requests ---
  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await API.get('/admin/enrollments/requests');
      if (res.data?.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching enrollment requests:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch student enrollment requests');
    } finally {
      setLoadingRequests(false);
    }
  };

  // --- Fetch Courses ---
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await API.get('/admin/enrollments/courses');
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin courses:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch course fee options');
    } finally {
      setLoadingCourses(false);
    }
  };

  // --- Status Update Handler ---
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await API.put(`/admin/enrollments/requests/${id}`, { status: newStatus });
      if (res.data?.success) {
        setRequests((prev) =>
          prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r))
        );
        if (selectedRequest && selectedRequest._id === id) {
          setSelectedRequest({ ...selectedRequest, status: newStatus });
        }
        toast.success(`Status updated to ${newStatus}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update request status');
    }
  };

  // --- Delete Request ---
  const handleDeleteRequest = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student enrollment request?')) return;
    try {
      const res = await API.delete(`/admin/enrollments/requests/${id}`);
      if (res.data?.success) {
        setRequests((prev) => prev.filter((r) => r._id !== id));
        if (selectedRequest && selectedRequest._id === id) setSelectedRequest(null);
        toast.success('Enrollment request deleted successfully.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete request');
    }
  };

  // --- Course Form Handlers ---
  const openAddCourseModal = () => {
    setEditingCourse(null);
    setCourseFormData({
      courseName: '',
      fee: '',
      shortDescription: '',
      instructions: 'Scan the UPI QR Code using GPay, PhonePe, or Paytm. Transfer the amount and enter your UTR / Transaction ID below.',
      upiId: '9443879989@ybl',
      qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=9443879989@ybl%26pn=Elite%20Market%20Academy',
      isActive: true,
    });
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (course) => {
    setEditingCourse(course);
    setCourseFormData({
      courseName: course.courseName,
      fee: course.fee,
      shortDescription: course.shortDescription || '',
      instructions: course.instructions || '',
      upiId: course.upiId,
      qrCode: course.qrCode,
      isActive: course.isActive,
    });
    setIsCourseModalOpen(true);
  };

  const handleQrFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCourseFormData((prev) => ({ ...prev, qrCode: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSavingCourse(true);
    try {
      const res = editingCourse
        ? await API.put(`/admin/enrollments/courses/${editingCourse._id}`, courseFormData)
        : await API.post('/admin/enrollments/courses', courseFormData);

      if (res.data?.success) {
        toast.success(editingCourse ? 'Course updated successfully!' : 'New course added successfully!');
        setIsCourseModalOpen(false);
        fetchCourses();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save course option');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course fee option?')) return;
    try {
      const res = await API.delete(`/admin/enrollments/courses/${id}`);
      if (res.data?.success) {
        setCourses((prev) => prev.filter((c) => c._id !== id));
        toast.success('Course option deleted.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete course');
    }
  };

  const handleToggleCourseActive = async (course) => {
    try {
      const res = await API.put(`/admin/enrollments/courses/${course._id}`, { isActive: !course.isActive });
      if (res.data?.success) {
        setCourses((prev) =>
          prev.map((c) => (c._id === course._id ? { ...c, isActive: !c.isActive } : c))
        );
        toast.success(`Course set to ${!course.isActive ? 'Active' : 'Inactive'}`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied UTR to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered Requests
  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      r.fullName?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.phone?.toLowerCase().includes(q) ||
      r.selectedCourse?.toLowerCase().includes(q) ||
      r.transactionId?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 shrink-0"><CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Confirmed</span>;
      case 'Contacted':
        return <span className="px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 shrink-0"><PhoneCall className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Contacted</span>;
      case 'Rejected':
        return <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 shrink-0"><XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Rejected</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 shrink-0"><Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Pending</span>;
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-7xl mx-auto w-full font-sans pb-16 px-1 sm:px-0 text-left">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col gap-3 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
        <div className="flex flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 shadow-2xs"
              title="Go Back"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 dark:text-slate-200" />
            </button>
            
            <div className="p-1.5 sm:p-2 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-500/30 shrink-0">
              <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>

            <div className="flex flex-col min-w-0">
              <h1 className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                Enrollment Management
              </h1>
              <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Manage student enrollment requests, course fees, UPI & QR codes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={activeTab === 'requests' ? fetchRequests : fetchCourses}
            disabled={loadingRequests || loadingCourses}
            className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0 active:scale-95 shadow-2xs"
          >
            <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${loadingRequests || loadingCourses ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center bg-slate-100 dark:bg-[#0E1E17] p-1 rounded-xl border border-slate-200 dark:border-[#1F3A2E] w-full sm:w-fit">
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex-1 sm:flex-none text-center px-3 sm:px-5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'requests'
                ? 'bg-white dark:bg-[#12241C] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Student Requests ({requests.length})
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex-1 sm:flex-none text-center px-3 sm:px-5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-white dark:bg-[#12241C] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Fee Structure & QR ({courses.length})
          </button>
        </div>
      </div>

      {/* --- TAB 1: STUDENT ENROLLMENT REQUESTS --- */}
      {activeTab === 'requests' && (
        <div className="flex flex-col gap-3.5 sm:gap-4 bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-xl overflow-hidden">
          
          {/* Search & Filter Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
            
            {/* Status Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none pb-1 sm:pb-0">
              <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1 shrink-0">
                <Filter className="w-3.5 h-3.5 shrink-0" /> Status:
              </span>
              {['All', 'Pending', 'Contacted', 'Confirmed', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    statusFilter === st
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#12231C]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative flex items-center w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none shrink-0" />
              <input
                type="text"
                placeholder="Search by name, email, UTR..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2 font-medium focus:outline-none focus:border-emerald-500 w-full"
              />
            </div>

          </div>

          {/* TABLE FORMAT FOR BOTH MOBILE & DESKTOP (Horizontal Scroll Enabled) */}
          {loadingRequests ? (
            <div className="py-16 text-center text-xs font-mono text-slate-500 animate-pulse">
              Loading Student Enrollment Requests...
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="py-16 text-center text-xs font-bold text-slate-500">
              No student enrollment requests found matching your filters.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-3.5 sm:mx-0 px-3.5 sm:px-0">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[9px] sm:text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/80 dark:bg-[#0D1B15]">
                    <th className="py-2.5 px-3 rounded-l-lg">Student Name</th>
                    <th className="py-2.5 px-3">Contact Info</th>
                    <th className="py-2.5 px-3">Selected Course</th>
                    <th className="py-2.5 px-3 text-right">Paid Amount</th>
                    <th className="py-2.5 px-3">Transaction UTR</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right rounded-r-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-[11px] sm:text-xs font-medium">
                  {filteredRequests.map((req) => (
                    <tr
                      key={req._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#0D1B15]/60 transition-colors"
                    >
                      {/* Student Name */}
                      <td className="py-2.5 px-3 font-black text-slate-900 dark:text-white max-w-[140px] truncate">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0">
                            {req.fullName ? req.fullName.charAt(0).toUpperCase() : 'S'}
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white truncate" title={req.fullName}>
                            {req.fullName}
                          </span>
                        </div>
                      </td>

                      {/* Contact Info (Phone & Email) */}
                      <td className="py-2.5 px-3">
                        <div className="flex flex-col min-w-0">
                          <a href={`tel:${req.phone}`} className="font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-500">
                            {req.phone}
                          </a>
                          <a href={`mailto:${req.email}`} className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px] hover:text-blue-400" title={req.email}>
                            {req.email}
                          </a>
                        </div>
                      </td>

                      {/* Selected Course */}
                      <td className="py-2.5 px-3 font-bold text-amber-600 dark:text-amber-400 max-w-[160px] truncate" title={req.selectedCourse}>
                        {req.selectedCourse}
                      </td>

                      {/* Amount */}
                      <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-600 dark:text-emerald-400">
                        ₹{req.amount?.toLocaleString('en-IN')}
                      </td>

                      {/* Transaction UTR */}
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                        <div className="flex items-center gap-1">
                          <span className="truncate max-w-[120px]" title={req.transactionId}>{req.transactionId}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(req.transactionId, req._id)}
                            className="p-1 text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                            title="Copy UTR"
                          >
                            {copiedId === req._id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 font-mono text-[10px] sm:text-[11px]">
                        {req.paymentDate || new Date(req.createdAt).toLocaleDateString()}
                      </td>

                      {/* Status */}
                      <td className="py-2.5 px-3 text-center">
                        {getStatusBadge(req.status)}
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRequest(req)}
                            className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20"
                            title="View Full Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateStatus(req._id, e.target.value)}
                            className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-[10px] sm:text-[11px] font-bold rounded-lg px-1.5 py-1 outline-none cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Rejected">Rejected</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleDeleteRequest(req._id)}
                            className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20"
                            title="Delete Request"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- TAB 2: COURSE FEE STRUCTURE & QR CODES --- */}
      {activeTab === 'courses' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#07120D] p-4 rounded-2xl border border-slate-200 dark:border-[#1F3A2E]">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                Admin Managed Fee Structure
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                Changes automatically reflect on the public `/enrollment` page.
              </p>
            </div>
            <button
              onClick={openAddCourseModal}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Enrollment Option</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {courses.map((c) => (
              <div
                key={c._id}
                className={`bg-white dark:bg-[#07120D] rounded-2xl sm:rounded-3xl border p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 transition-all shadow-2xs relative ${
                  c.isActive
                    ? 'border-slate-200 dark:border-[#1F3A2E]'
                    : 'border-slate-300 dark:border-rose-900/40 opacity-70 bg-slate-50/50'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base leading-snug">
                      {c.courseName}
                    </span>
                    <button
                      onClick={() => handleToggleCourseActive(c)}
                      className={`px-2.5 py-1 rounded-full text-[10px] sm:text-[10.5px] font-mono font-bold cursor-pointer transition-all shrink-0 ${
                        c.isActive
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-300'
                          : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-400 border border-rose-300'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-xs font-mono text-slate-400">Fee:</span>
                    <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      ₹{c.fee?.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {c.shortDescription && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {c.shortDescription}
                    </p>
                  )}

                  {/* QR Code & UPI Preview */}
                  <div className="p-3 bg-slate-50 dark:bg-[#0D1B15] rounded-2xl border border-slate-200 dark:border-[#1F3A2E] flex items-center gap-3">
                    <img
                      src={c.qrCode}
                      alt="QR Code"
                      className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-lg border bg-white p-1 shrink-0"
                    />
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-[9.5px] font-mono font-bold text-slate-400 uppercase">UPI ID</span>
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate">
                        {c.upiId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-[#1F3A2E] pt-3.5">
                  <button
                    onClick={() => openEditCourseModal(c)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-700 dark:text-slate-300 font-bold text-xs hover:text-emerald-500 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDeleteCourse(c._id)}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-bold text-xs hover:bg-rose-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- MODAL: VIEW STUDENT DETAILS --- */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#07120D] rounded-3xl border border-slate-200 dark:border-[#1F3A2E] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 text-left max-h-[90vh] overflow-y-auto my-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1F3A2E] pb-3">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Student Enrollment Record
              </h3>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Student Name:</span>
                <span className="font-black text-slate-900 dark:text-white text-sm">{selectedRequest.fullName}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Email Address:</span>
                <a href={`mailto:${selectedRequest.email}`} className="font-mono text-blue-500 hover:underline">{selectedRequest.email}</a>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Phone Number:</span>
                <a href={`tel:${selectedRequest.phone}`} className="font-mono text-emerald-500 font-bold hover:underline">{selectedRequest.phone}</a>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Selected Course:</span>
                <span className="font-extrabold text-amber-500">{selectedRequest.selectedCourse}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Paid Amount:</span>
                <span className="font-black text-emerald-500 text-sm">₹{selectedRequest.amount?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Transaction UTR:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{selectedRequest.transactionId}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#1F3A2E] pb-2">
                <span className="text-slate-500 font-bold">Payment Date:</span>
                <span className="font-mono">{selectedRequest.paymentDate}</span>
              </div>
              {selectedRequest.message && (
                <div className="pt-2">
                  <span className="text-slate-500 font-bold block mb-1">Student Remarks:</span>
                  <div className="p-3 bg-slate-50 dark:bg-[#0D1B15] rounded-xl text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedRequest.message}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#1F3A2E] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500">Update Status:</span>
              <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                {['Pending', 'Contacted', 'Confirmed', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatus(selectedRequest._id, st)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                      selectedRequest.status === st
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- MODAL: ADD / EDIT COURSE --- */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#07120D] rounded-3xl border border-slate-200 dark:border-[#1F3A2E] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 text-left max-h-[90vh] overflow-y-auto my-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1F3A2E] pb-3">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {editingCourse ? 'Edit Enrollment Option' : 'Add New Enrollment Option'}
              </h3>
              <button
                onClick={() => setIsCourseModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Course / Program Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Technical Analysis Masterclass"
                  value={courseFormData.courseName}
                  onChange={(e) => setCourseFormData({ ...courseFormData, courseName: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-emerald-500 font-semibold text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Course Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 4999"
                    value={courseFormData.fee}
                    onChange={(e) => setCourseFormData({ ...courseFormData, fee: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-emerald-500 font-bold text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Official UPI ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9443879989@ybl"
                    value={courseFormData.upiId}
                    onChange={(e) => setCourseFormData({ ...courseFormData, upiId: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-emerald-500 font-mono font-bold text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Short Description</label>
                <input
                  type="text"
                  placeholder="Brief overview of course outcome..."
                  value={courseFormData.shortDescription}
                  onChange={(e) => setCourseFormData({ ...courseFormData, shortDescription: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Instructions</label>
                <textarea
                  rows="2"
                  placeholder="Step-by-step payment instructions..."
                  value={courseFormData.instructions}
                  onChange={(e) => setCourseFormData({ ...courseFormData, instructions: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2 text-slate-900 dark:text-white outline-none focus:border-emerald-500 resize-none text-xs"
                />
              </div>

              {/* Dynamic QR Code File Upload / URL */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Dynamic QR Code Image *</label>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  {courseFormData.qrCode && (
                    <img
                      src={courseFormData.qrCode}
                      alt="QR Preview"
                      className="w-16 h-16 object-contain rounded-lg border bg-white p-1 shrink-0"
                    />
                  )}
                  <div className="flex flex-col gap-1.5 w-full">
                    <input
                      type="text"
                      required
                      placeholder="Paste Image URL or Upload File"
                      value={courseFormData.qrCode}
                      onChange={(e) => setCourseFormData({ ...courseFormData, qrCode: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-300 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-[11px] font-mono text-slate-900 dark:text-white outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload QR Code Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={courseFormData.isActive}
                  onChange={(e) => setCourseFormData({ ...courseFormData, isActive: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                  Option Active on Public Enrollment Page
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1F3A2E]">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCourse}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md cursor-pointer transition-all"
                >
                  {savingCourse ? 'Saving...' : editingCourse ? 'Update Option' : 'Add Option'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminEnrollmentPage;
