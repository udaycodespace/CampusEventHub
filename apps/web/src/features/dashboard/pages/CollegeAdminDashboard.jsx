import { useState, useEffect } from "react";
import DashboardLayout from "../../../components/DashboardLayout";
import useAuth from "../../../hooks/useAuth";
import API from "../../../api/axios";
import toast from "react-hot-toast";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { fetchMyEvents } from "../../../services/eventService";
import { fetchEventRegistrations, rejectRegistration } from "../../../services/registrationService";
import { XCircle, Plus, Shield, Mail, AlertTriangle, X, Loader2 } from "lucide-react";

import CollegeAdminDashboardOverview from "./CollegeAdminDashboardOverview.jsx";
import CollegeAdminDashboardEvents from "./CollegeAdminDashboardEvents.jsx";
import CollegeAdminDashboardApprovals from "./CollegeAdminDashboardApprovals.jsx";
import CollegeAdminDashboardRegistrations from "./CollegeAdminDashboardRegistrations.jsx";
import CollegeAdminDashboardFeedback from "./CollegeAdminDashboardFeedback.jsx";

const CollegeAdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'overview';

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentStatusFilter, setStudentStatusFilter] = useState("all");

    const fetchAllStudents = async () => {
      try {
        setStudentsLoading(true);
        const res = await API.get("/auth/college/all-students");
        setAllStudents(res.data?.data?.users || []);
      } catch (err) {
        setAllStudents([]);
      } finally {
        setStudentsLoading(false);
      }
    };
  const [pendingStudentsLoading, setPendingStudentsLoading] = useState(false);
  const [feedbackRows, setFeedbackRows] = useState([]);
  const [feedbackSummaries, setFeedbackSummaries] = useState([]);
  const [feedbackMeta, setFeedbackMeta] = useState({ responseRate: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, topIssues: [] });
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectionDetail, setSelectionDetail] = useState({ show: false, type: null, data: null });
  const [regSearch, setRegSearch] = useState("");
  const [regStatusFilter, setRegStatusFilter] = useState("all");
  const [regEventFilter, setRegEventFilter] = useState("all");
  const [eventSearch, setEventSearch] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("all");
  const [expandedFeedbackId, setExpandedFeedbackId] = useState(null);


  const [rejectionModal, setRejectionModal] = useState({ show: false, id: null, type: null });
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionLoading, setRejectionLoading] = useState(false);

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];
  const emptyStats = { totalEvents: 0, ongoingCount: 0, totalRegistrations: 0, totalParticipants: 0, pendingRegistrations: 0, averageCapacityPercent: 0, pendingApprovalCount: 0, capacityAlerts: [] };

  useEffect(() => {
    fetchDashboardData();
    fetchPendingStudents();
    fetchAllStudents();
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      const res = await API.get("/feedback/college/mine");
      setFeedbackRows(res.data?.data?.feedback || []);
      setFeedbackSummaries(res.data?.data?.eventSummaries || []);
      setFeedbackMeta(res.data?.data?.analytics || { responseRate: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, topIssues: [] });
    } catch (err) {
      setFeedbackRows([]);
      setFeedbackSummaries([]);
      setFeedbackMeta({ responseRate: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, topIssues: [] });
    }
  };

  const fetchManagedRegistrations = async (events) => {
    if (!events.length) {
      setRegistrations([]);
      return;
    }

    const registrationResults = await Promise.allSettled(
      events.map((event) => fetchEventRegistrations(event._id))
    );

    const nextRegistrations = registrationResults.flatMap((result, index) => {
      if (result.status !== "fulfilled") {
        return [];
      }

      const sourceEvent = events[index];
      const rows = result.value?.data?.data?.registrations || [];

      return rows.map((registration) => ({
        ...registration,
        event: registration.event && typeof registration.event === "object"
          ? registration.event
          : {
              _id: sourceEvent._id,
              title: sourceEvent.title,
              category: sourceEvent.category,
            },
      }));
    });

    setRegistrations(nextRegistrations);
  };

  const fetchPendingStudents = async () => {
    try {
      setPendingStudentsLoading(true);
      const res = await API.get("/auth/college/pending-students");
      setPendingStudents(res.data?.data?.users || []);
    } catch (err) {
      setPendingStudents([]);
    } finally {
      setPendingStudentsLoading(false);
    }
  };

  const handlePendingStudentAction = async (studentId, action) => {
    if (action === "reject") {
      setRejectionModal({ show: true, id: studentId, type: 'student' });
      return;
    }
    try {
      await API.patch(`/auth/admin/approve-user/${studentId}`);
      toast.success("Student approved");
      fetchPendingStudents();
      fetchAllStudents();
    } catch (err) {
      toast.error("Failed to approve student");
    }
  };

  const submitRejection = async () => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setRejectionLoading(true);
    try {
      if (rejectionModal.type === 'student') {
        await API.delete(`/auth/admin/reject-user/${rejectionModal.id}`, { data: { reason: rejectionReason } });
        toast.success("Student application rejected");
        fetchPendingStudents();
        fetchAllStudents();
      } else {
        await rejectRegistration(rejectionModal.id, { reason: rejectionReason });
        toast.success("Registration rejected");
        fetchDashboardData();
      }
      setRejectionModal({ show: false, id: null, type: null });
      setRejectionReason("");
    } catch (err) {
      toast.error("Rejection failed");
    } finally {
      setRejectionLoading(false);
    }
  };

  const filteredAllStudents = allStudents.filter((student) => {
    const haystack = `${student.firstName || ""} ${student.lastName || ""} ${student.email || ""}`.toLowerCase();
    const status = student.accountStatus;
    const matchesSearch = haystack.includes(studentSearch.toLowerCase());
    const matchesStatus = studentStatusFilter === "all" || status === studentStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, analyticsRes, eventsRes] = await Promise.allSettled([
        API.get("/dashboards/college-admin"),
        API.get("/dashboards/analytics"),
        fetchMyEvents()
      ]);
      setStats(statsRes.status === "fulfilled" ? { ...emptyStats, ...statsRes.value?.data?.data } : emptyStats);
      setAnalytics(analyticsRes.status === "fulfilled" ? analyticsRes.value?.data?.data : null);

      const events = eventsRes.status === "fulfilled" ? (eventsRes.value?.data?.data?.events || []) : [];
      setMyEvents(events);
      await fetchManagedRegistrations(events);
    } catch (err) {
      toast.error("Failed to load dashboard data.");
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (regId, status) => {
    toast("Registrations are auto-managed. Students are confirmed or waitlisted automatically.");
  };

  const handleViewEvent = (event) => {
    setSelectionDetail({ show: true, type: 'event', data: event });
  };

  const handleViewStudent = (student) => {
    setSelectionDetail({ show: true, type: 'user', data: student });
  };

  const pendingRegistrations = registrations.filter(r => r.status === 'pending');
  const averageRating = feedbackSummaries.length
    ? (feedbackSummaries.reduce((acc, curr) => acc + (curr.avgRating || 0), 0) / feedbackSummaries.length)
    : null;
  const ratingDisplay = averageRating ? `${averageRating.toFixed(1)} / 5` : "-";
  const registrationsThisMonth = (analytics?.registrationTrend || []).reduce((acc, row) => acc + (row.count || 0), 0);

  const filteredActivity = (stats?.recentActivity || [])
    .filter((activity) => {
      const msg = (activity.displayMessage || activity.message || "").toLowerCase();
      const title = (activity.title || "").toLowerCase();
      const type = (activity.type || "").toLowerCase();

      if (title === "account approved") return false;
      if (msg.includes("you can now log in")) return false;
      if (type === "success" && msg.includes("approved")) return false;

      return (
        msg.includes("student") ||
        msg.includes("registration") ||
        msg.includes("event") ||
        msg.includes("application")
      );
    })
    .slice(0, 5);

  const recentEvents = [...myEvents].slice(0, 3);

  const getEventStatusLabel = (event) => {
    if (event.status === "cancelled") return "Cancelled";
    if (event.hasPendingUpdate) return "Update Pending";
    if (!event.isApproved || event.status === "pending_approval") return "Pending Approval";
    if (event.status === "rejected") return "Rejected";
    if (event.status === "paused") return "Paused";
    return "Live";
  };

  const getMyEventStatusKey = (event) => {
    if (event.status === "cancelled") return "cancelled";
    if (event.status === "rejected") return "rejected";
    if (event.status === "paused") return "paused";
    if (event.hasPendingUpdate || !event.isApproved || event.status === "pending_approval") return "pending";
    return "live";
  };

  const getEventStatusClass = (event) => {
    if (event.status === "cancelled") return "bg-slate-100 text-slate-600";
    if (event.hasPendingUpdate) return "bg-blue-50 text-blue-600";
    if (!event.isApproved || event.status === "pending_approval") return "bg-amber-50 text-amber-600";
    if (event.status === "rejected") return "bg-rose-50 text-rose-600";
    if (event.status === "paused") return "bg-orange-50 text-orange-600";
    return "bg-emerald-50 text-emerald-600";
  };

  const feedbackByEvent = feedbackSummaries.reduce((acc, row) => {
    acc[String(row.eventId)] = row;
    return acc;
  }, {});

  const eventStatusCounts = {
    all: myEvents.length,
    live: myEvents.filter((event) => getMyEventStatusKey(event) === "live").length,
    pending: myEvents.filter((event) => getMyEventStatusKey(event) === "pending").length,
    paused: myEvents.filter((event) => getMyEventStatusKey(event) === "paused").length,
    rejected: myEvents.filter((event) => getMyEventStatusKey(event) === "rejected").length,
  };

  const filteredMyEvents = myEvents
    .filter((event) => event.title?.toLowerCase().includes(eventSearch.toLowerCase()))
    .filter((event) => eventStatusFilter === "all" || getMyEventStatusKey(event) === eventStatusFilter);

  const normalizeRegistrationStatus = (status) => {
    if (status === "confirmed") return "approved";
    return status;
  };

  const registrationsWithMeta = registrations.map((registration) => ({
    ...registration,
    normalizedStatus: normalizeRegistrationStatus(registration.status),
  }));

  const registrationCounts = {
    all: registrationsWithMeta.length,
    pending: registrationsWithMeta.filter((r) => r.normalizedStatus === "pending").length,
    approved: registrationsWithMeta.filter((r) => r.normalizedStatus === "approved").length,
    rejected: registrationsWithMeta.filter((r) => r.normalizedStatus === "rejected").length,
  };

  const filteredRegistrations = registrationsWithMeta
    .filter((r) => regStatusFilter === "all" || r.normalizedStatus === regStatusFilter)
    .filter((r) => regEventFilter === "all" || String(r.event?._id) === regEventFilter)
    .filter((r) => {
      if (!regSearch) return true;
      const haystack = `${r.user?.firstName || ""} ${r.user?.lastName || ""} ${r.user?.email || ""} ${r.event?.title || ""}`.toLowerCase();
      return haystack.includes(regSearch.toLowerCase());
    });

  const registrationEmptyLabel = regStatusFilter === "pending"
    ? "No pending registrations."
    : regStatusFilter === "approved"
      ? "No approved registrations yet."
      : regStatusFilter === "rejected"
        ? "No rejected registrations."
        : "No registrations yet.";

  const participationStyleLabel = (registration) => {
    const teamSize = Number(registration.teamSize || registration.customRequirements?.teamSize || registration.customResponses?.teamSize || 1);
    if (teamSize === 2) return "Duo";
    if (teamSize === 3) return "Trio";
    if (teamSize >= 4) return "Quad";
    return "Solo";
  };

  const renderStars = (rating = 0) => {
    const rounded = Math.round(Number(rating));
    return "*****".slice(0, rounded) + ".....".slice(0, 5 - rounded);
  };

  if (!user?.isVerified) {
    return (
      <DashboardLayout pendingRegistrations={pendingRegistrations.length} pendingStudents={pendingStudents.length}>
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
          <div className="w-20 h-20 bg-amber-50 rounded-[2rem] flex items-center justify-center mb-8 border border-amber-100 shadow-xl shadow-amber-50">
            <Mail className="w-10 h-10 text-amber-500" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 italic mb-4">Verification Required</h2>
          <p className="text-slate-500 max-w-md font-medium leading-relaxed mb-8">
            Your email is not verified yet. Please check your inbox and click the verification link.
            Need a new link? Use <Link to="/resend-verification" className="text-indigo-600 font-bold hover:underline">Resend Verification</Link> on the login page.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (!user?.isApproved) {
    return (
      <DashboardLayout pendingRegistrations={pendingRegistrations.length} pendingStudents={pendingStudents.length}>
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
          <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center mb-8 border border-indigo-100 shadow-xl shadow-indigo-50 animate-pulse">
            <Shield className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 italic mb-4">Verification Complete</h2>
          <p className="text-slate-500 max-w-md font-medium leading-relaxed">
            Your application is under review by the <span className="text-slate-900 font-bold">SuperAdmin</span>.
            You'll get an email notification once your account is fully authorized.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (loading || !stats) {
    return (
      <DashboardLayout pendingRegistrations={pendingRegistrations.length} pendingStudents={pendingStudents.length}>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loading Dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pendingRegistrations={pendingRegistrations.length} pendingStudents={pendingStudents.length}>
      <div className="max-w-7xl mx-auto space-y-8 relative">
        {                  }
        <header className="flex flex-col gap-3 pb-5 border-b border-slate-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl md:text-[2.4rem] font-bold text-slate-900 tracking-tight">
                {activeTab === 'overview' && 'Dashboard'}
                {activeTab === 'events' && 'My Events'}
                {activeTab === 'registrations' && 'Registrations'}
                {activeTab === 'approvals' && 'Students'}
                {activeTab === 'feedback' && 'Feedback'}
              </h1>
              <p className="text-slate-600 font-medium text-sm mt-1">
                {activeTab === 'overview' && 'Your college at a glance'}
                {activeTab === 'events' && "All events you've created"}
                {activeTab === 'registrations' && 'Manage registration requests'}
                {activeTab === 'approvals' && 'Review student applications'}
                {activeTab === 'feedback' && 'What students are saying'}
              </p>
            </div>
            {(activeTab === 'overview' || activeTab === 'events') && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/create-event")}
                  className="px-5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Event
                </button>
              </div>
            )}
          </div>
        </header>

        {activeTab === 'overview' && <CollegeAdminDashboardOverview {...{ COLORS, analytics, feedbackRows, filteredActivity, getEventStatusClass, getEventStatusLabel, navigate, pendingRegistrations, pendingStudents, ratingDisplay, recentEvents, registrationsThisMonth, stats, timeAgo }} />}

        {activeTab === 'events' && <CollegeAdminDashboardEvents {...{ eventSearch, eventStatusCounts, eventStatusFilter, feedbackByEvent, filteredMyEvents, getEventStatusClass, getEventStatusLabel, navigate, setEventSearch, setEventStatusFilter }} />}

        {activeTab === 'approvals' && <CollegeAdminDashboardApprovals {...{ fetchPendingStudents, filteredAllStudents, handlePendingStudentAction, handleViewStudent, pendingStudents, pendingStudentsLoading, setStudentSearch, setStudentStatusFilter, studentSearch, studentStatusFilter, studentsLoading, timeAgo }} />}

        {selectionDetail.show && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-2xl bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-scale-up">
              <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">
                    {selectionDetail.type === 'event' ? selectionDetail.data.title : `${selectionDetail.data.firstName} ${selectionDetail.data.lastName}`}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    {selectionDetail.type === 'event' ? 'Event Details' : 'Student Details'}
                  </p>
                </div>
                <button onClick={() => setSelectionDetail({ show: false, type: null, data: null })} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <div className="p-10 overflow-y-auto no-scrollbar space-y-8">
                {selectionDetail.type === 'event' ? (
                  <>
                    <div className="h-48 rounded-2xl overflow-hidden shadow-inner relative group">
                      <img src={selectionDetail.data.bannerImage || "/images/campus_life_professional.png"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
                        <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">{selectionDetail.data.category}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 text-sm">
                      <div className="space-y-4">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Schedule</p>
                          <p className="font-bold text-slate-800">{new Date(selectionDetail.data.startDate).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Location</p>
                          <p className="font-bold text-slate-800">{selectionDetail.data.location}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Capacity Management</p>
                          <p className="font-bold text-indigo-600">{selectionDetail.data.registrationsCount || 0} / {selectionDetail.data.maxParticipants || 'Unlimited'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${selectionDetail.data.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                            {selectionDetail.data.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Description</p>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">{selectionDetail.data.description}</p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-8">
                    <div className="flex items-center gap-8">
                      <div className="w-24 h-24 rounded-[2rem] bg-indigo-50 text-indigo-600 flex items-center justify-center text-3xl font-black shadow-inner">
                        {selectionDetail.data.firstName[0]}{selectionDetail.data.lastName[0]}
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-slate-900 italic">{selectionDetail.data.firstName} {selectionDetail.data.lastName}</h4>
                        <p className="text-slate-500 font-medium">{selectionDetail.data.email}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-3 py-1 bg-indigo-600 text-white text-[8px] font-black uppercase rounded-full tracking-widest">Student</span>
                          <span className={`px-3 py-1 text-[8px] font-black uppercase rounded-full tracking-widest ${selectionDetail.data.isVerified ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {selectionDetail.data.isVerified ? 'Email Verified' : 'Unverified'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 border-t border-slate-100 pt-8">
                      <div className="space-y-6">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Official College ID</p>
                          <p className="font-bold text-slate-800">{selectionDetail.data.officialId || "Not Provided"}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Phone Contact</p>
                          <p className="font-bold text-slate-800">{selectionDetail.data.phone || "Not Provided"}</p>
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Department/Year</p>
                          <p className="font-bold text-slate-800">{selectionDetail.data.department || "Academic General"} {selectionDetail.data.year ? `(${selectionDetail.data.year})` : ""}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Registration Date</p>
                          <p className="font-bold text-slate-800">{new Date(selectionDetail.data.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>

                    {selectionDetail.data.bio && (
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Student Bio</p>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed italic">"{selectionDetail.data.bio}"</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="px-10 py-6 bg-slate-50/50 border-t border-slate-50 flex justify-end">
                <button onClick={() => setSelectionDetail({ show: false, type: null, data: null })} className="px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200 overflow-hidden relative group">
                  <span className="relative z-10 text-white">Close</span>
                  <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'registrations' && <CollegeAdminDashboardRegistrations {...{ filteredRegistrations, myEvents, navigate, participationStyleLabel, regEventFilter, regSearch, regStatusFilter, registrationCounts, registrationEmptyLabel, setRegEventFilter, setRegSearch, setRegStatusFilter, timeAgo }} />}

        {activeTab === 'feedback' && <CollegeAdminDashboardFeedback {...{ averageRating, expandedFeedbackId, feedbackMeta, feedbackRows, feedbackSummaries, renderStars, setExpandedFeedbackId }} />}

        {                     }
        {rejectionModal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
              <div className="px-8 py-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-slate-900 italic tracking-tight">Reject Request</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason for rejection.</p>
                  </div>
                </div>
                <button onClick={() => setRejectionModal({ show: false, id: null, type: null })} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason for rejection</label>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${rejectionReason.length < 10 ? 'text-amber-500' : 'text-slate-400'}`}>
                      {rejectionReason.length}/500
                    </span>
                  </div>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value.slice(0, 500))}
                    placeholder="State clearly why this application is being rejected..."
                    className="w-full h-40 bg-slate-50 border-none rounded-[1.5rem] p-6 text-sm font-medium focus:ring-2 focus:ring-rose-100 placeholder:text-slate-300 transition-all resize-none shadow-inner text-slate-900"
                  />
                  {rejectionReason.length > 0 && rejectionReason.length < 10 && (
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-tight ml-1">Reason must be at least 10 characters</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button
                    onClick={submitRejection}
                    disabled={rejectionLoading || rejectionReason.trim().length < 10}
                    className="w-full sm:flex-1 py-4 bg-rose-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {rejectionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />}
                    Confirm Rejection
                  </button>
                  <button
                    onClick={() => setRejectionModal({ show: false, id: null, type: null })}
                    className="w-full sm:w-auto px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

const timeAgo = (dateInput) => {
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

export default CollegeAdminDashboard;
