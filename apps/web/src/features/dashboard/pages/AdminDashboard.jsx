import { useState, useEffect } from "react";
import DashboardLayout from "../../../components/DashboardLayout";
import API from "../../../api/axios";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import {
  approveEvent,
  fetchEventById,
  fetchEvents as fetchEventsRequest,
  rejectEvent,
  updateEvent,
} from "../../../services/eventService";
import { Users, Calendar, CheckCircle, XCircle, AlertTriangle, Building2, UserCheck, Activity, X, Loader2, ShieldCheck, AlertCircle } from "lucide-react";

import AdminDashboardOverview from "./AdminDashboardOverview.jsx";
import AdminDashboardAlerts from "./AdminDashboardAlerts.jsx";
import AdminDashboardMonitoring from "./AdminDashboardMonitoring.jsx";
import AdminDashboardModeration from "./AdminDashboardModeration.jsx";
import AdminDashboardFeedbackInsights from "./AdminDashboardFeedbackInsights.jsx";
import AdminDashboardGovernanceLogs from "./AdminDashboardGovernanceLogs.jsx";
import AdminDashboardColleges from "./AdminDashboardColleges.jsx";
import AdminDashboardEvents from "./AdminDashboardEvents.jsx";
import AdminDashboardUsers from "./AdminDashboardUsers.jsx";
import AdminDashboardAnalytics from "./AdminDashboardAnalytics.jsx";
import AdminDashboardApprovals from "./AdminDashboardApprovals.jsx";

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'overview';

  const emptyStats = {
    totalColleges: 0,
    totalEvents: 0,
    totalStudents: 0,
    totalCollegeAdmins: 0,
    pendingAdmins: 0,
    pendingEvents: 0,
    totalRegistrations: 0,
    approvedRegistrations: 0,
    pendingRegistrations: 0,
    ongoingEvents: 0,
    deadlineAlerts: [],
    capacityAlerts: [],
    recentActivity: [],
  };
  const emptyAnalytics = {
    registrationTrend: [],
    categoryDistribution: [],
    collegeParticipation: [],
  };

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [feedbackAnalytics, setFeedbackAnalytics] = useState({ summary: {}, perCollege: [], lowestRatedEvents: [] });
  const [platformSignals, setPlatformSignals] = useState({ lowRatingAlerts: [], highNoShowEvents: [], frequentEditEvents: [], capacityAnomalies: [] });
  const [signalsLoading, setSignalsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingAdmins, setPendingAdmins] = useState([]);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [moderationComments, setModerationComments] = useState([]);
  const [selectedPendingEvent, setSelectedPendingEvent] = useState(null);
  const [selectionDetail, setSelectionDetail] = useState({ show: false, type: null, data: null });
  const [creatingCollege, setCreatingCollege] = useState(false);
  const [collegeForm, setCollegeForm] = useState({ name: '', code: '', email: '', phone: '' });


  const [rejectionModal, setRejectionModal] = useState({ show: false, id: null, type: null });
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionLoading, setRejectionLoading] = useState(false);


  const [allColleges, setAllColleges] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(false);
  const [collegeSearch, setCollegeSearch] = useState('');


  const [allUsers, setAllUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');


  const [allEvents, setAllEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventSearch, setEventSearch] = useState('');
  const [eventSort, setEventSort] = useState('newest');

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];
  const ROLE_LABEL = { admin: 'Superadmin', college_admin: 'Admin', student: 'Student' };

  useEffect(() => {
    if (activeTab === 'colleges') fetchColleges();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'events') fetchEvents();
    if (activeTab === 'alerts') fetchSignals();
  }, [activeTab, eventSort, eventSearch]);

  const fetchData = async (signal) => {
    setLoading(true);
    try {
      const [statsRes, analyticsRes, adminsRes, eventsRes, feedbackAnalyticsRes, notificationsRes, commentsRes] = await Promise.allSettled([
        API.get("/dashboards/super-admin", { signal }),
        API.get("/dashboards/analytics", { signal }),
        API.get("/auth/admin/pending-users", { signal }),
        fetchEventsRequest({ isApproved: false }, { signal }),
        API.get("/feedback/admin/analytics", { signal }),
        API.get("/notifications?role=admin&limit=10", { signal }),
        API.get("/comments/admin/moderation?limit=20", { signal }),
      ]);

      if (statsRes.status === "fulfilled") {
        const data = statsRes.value?.data?.data || {};
        setStats({
          ...emptyStats,
          ...data,
          deadlineAlerts: Array.isArray(data.deadlineAlerts) ? data.deadlineAlerts : [],
          capacityAlerts: Array.isArray(data.capacityAlerts) ? data.capacityAlerts : [],
          recentActivity: Array.isArray(data.recentActivity) ? data.recentActivity : [],
        });
      } else {
        setStats(emptyStats);
      }

      if (analyticsRes.status === "fulfilled") {
        const data = analyticsRes.value?.data?.data || {};
        setAnalytics({
          ...emptyAnalytics,
          ...data,
          registrationTrend: Array.isArray(data.registrationTrend) ? data.registrationTrend : [],
          categoryDistribution: Array.isArray(data.categoryDistribution) ? data.categoryDistribution : [],
          collegeParticipation: Array.isArray(data.collegeParticipation) ? data.collegeParticipation : [],
        });
      } else {
        setAnalytics(emptyAnalytics);
      }

      if (adminsRes.status === "fulfilled") {
        setPendingAdmins(adminsRes.value.data.data.users);
      }
      if (eventsRes.status === "fulfilled") setPendingEvents(eventsRes.value.data.data.events);
      if (feedbackAnalyticsRes.status === "fulfilled") {
        const data = feedbackAnalyticsRes.value.data?.data || {};
        setFeedbackAnalytics({
          summary: data.summary || {},
          perCollege: Array.isArray(data.perCollege) ? data.perCollege : [],
          lowestRatedEvents: Array.isArray(data.lowestRatedEvents) ? data.lowestRatedEvents : [],
        });
      }

      if (notificationsRes.status === "fulfilled") {
        const notifs = notificationsRes.value.data?.data?.notifications || [];
        setNotifications(notifs);
      }

      if (commentsRes.status === "fulfilled") {
        setModerationComments(commentsRes.value.data?.data?.comments || []);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        toast.error("Failed to refresh dashboard data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [user]);


  const fetchColleges = async () => {
    setCollegesLoading(true);
    try {
      const res = await API.get('/auth/admin/all-colleges');
      setAllColleges(res.data.data.colleges || []);
    } catch { toast.error('Failed to load colleges'); }
    finally { setCollegesLoading(false); }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await API.get('/auth/admin/all-users');
      setAllUsers(res.data.data.users || []);
    } catch { toast.error('Failed to load users'); }
    finally { setUsersLoading(false); }
  };

  const fetchEvents = async () => {
    setEventsLoading(true);
    try {
      const res = await fetchEventsRequest({
        limit: 1000,
        search: eventSearch || undefined,
        sort: eventSort,
      });
      setAllEvents(res.data.data.events || []);
    } catch { toast.error('Failed to load global events'); }
    finally { setEventsLoading(false); }
  };

  const fetchSignals = async () => {
    setSignalsLoading(true);
    try {
      const res = await API.get('/dashboards/signals');
      const data = res.data?.data || {};
      setPlatformSignals({
        lowRatingAlerts: Array.isArray(data.lowRatingAlerts) ? data.lowRatingAlerts : [],
        highNoShowEvents: Array.isArray(data.highNoShowEvents) ? data.highNoShowEvents : [],
        frequentEditEvents: Array.isArray(data.frequentEditEvents) ? data.frequentEditEvents : [],
        capacityAnomalies: Array.isArray(data.capacityAnomalies) ? data.capacityAnomalies : [],
      });
    } catch {                                }
    finally { setSignalsLoading(false); }
  };

  const handleApproveAdmin = async (id) => {
    try {
      await API.patch(`/auth/admin/approve-user/${id}`);
      toast.success("College Admin approved");
      setPendingAdmins(prev => prev.filter(a => a._id !== id));
      fetchData();
    } catch (err) {
      toast.error("Approval failed");
    }
  };

  const handleRejectAdmin = async (id) => {
    setRejectionModal({ show: true, id, type: 'admin' });
    setRejectionReason("");
  };

  const submitRejection = async () => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setRejectionLoading(true);
    try {
      if (rejectionModal.type === 'admin') {
        await API.delete(`/auth/admin/reject-user/${rejectionModal.id}`, { data: { reason: rejectionReason.trim() } });
        toast.success("College Admin application rejected");
        setPendingAdmins(prev => prev.filter(a => a._id !== rejectionModal.id));
      } else {
        await rejectEvent(rejectionModal.id, { reason: rejectionReason.trim() });
        toast.success("Event proposal rejected");
        setPendingEvents(prev => prev.filter(e => e._id !== rejectionModal.id));
      }
      setRejectionModal({ show: false, id: null, type: null });
      setRejectionReason("");
      fetchData();
    } catch (err) {
      toast.error("Rejection failed");
    } finally {
      setRejectionLoading(false);
    }
  };

  const handleRejectEvent = async (id) => {
    setRejectionModal({ show: true, id, type: 'event' });
    setRejectionReason("");
  };

  const handleApproveEvent = async (id) => {
    try {
      await approveEvent(id);
      toast.success("Event approved and live");
      setPendingEvents(prev => prev.filter(e => e._id !== id));
      if (selectionDetail?.data?._id === id) setSelectionDetail({ show: false, type: null, data: null });
      fetchData();
    } catch (err) {
      toast.error("Approval failed");
    }
  };

  const handleToggleVisibility = async (eventId, currentVisibility) => {
    try {
      await updateEvent(eventId, { isVisible: !currentVisibility });
      toast.success(`Event ${!currentVisibility ? 'visible' : 'hidden'} on feed`);
      fetchEvents();
    } catch (err) {
      toast.error("Visibility toggle failed");
    }
  };

  const handleViewPendingEvent = async (eventId) => {
    try {
      const res = await fetchEventById(eventId);
      setSelectionDetail({ show: true, type: 'event', data: res.data.data.event });
    } catch (error) {
      toast.error("Failed to fetch full event details");
    }
  };

  const handleViewPendingAdmin = (admin) => {
    setSelectionDetail({ show: true, type: 'admin', data: admin });
  };

  const handleViewUser = (user) => {
    setSelectionDetail({ show: true, type: 'user', data: user });
  };

  const handleCreateCollege = async (event) => {
    event.preventDefault();
    try {
      setCreatingCollege(true);
      await API.post('/colleges', {
        name: collegeForm.name,
        code: collegeForm.code,
        email: collegeForm.email,
        phone: collegeForm.phone,
      });
      toast.success('College created');
      setCollegeForm({ name: '', code: '', email: '', phone: '' });
      fetchColleges();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create college');
    } finally {
      setCreatingCollege(false);
    }
  };

  const handleRemoveComment = async (commentId) => {
    try {
      await API.delete(`/comments/${commentId}`);
      setModerationComments((prev) => prev.filter((item) => item._id !== commentId));
      toast.success("Comment removed");
    } catch (error) {
      toast.error("Failed to remove comment");
    }
  };

  const totalApprovalQueue = (stats?.pendingAdmins || 0) + (stats?.pendingEvents || 0);
  const approvalRate = stats?.totalRegistrations
    ? Math.round(((stats.approvedRegistrations || 0) / stats.totalRegistrations) * 100)
    : 0;
  const activeEventsRatio = stats?.totalEvents
    ? Math.round(((stats.ongoingEvents || 0) / stats.totalEvents) * 100)
    : 0;
  const avgRegistrationsPerEvent = stats?.totalEvents
    ? Math.round((stats.totalRegistrations || 0) / stats.totalEvents)
    : 0;

  const adminApprovalRate = (stats?.totalCollegeAdmins + stats?.pendingAdmins) > 0
    ? Math.round(((stats?.totalCollegeAdmins || 0) / ((stats?.totalCollegeAdmins || 0) + (stats?.pendingAdmins || 0))) * 100)
    : 0;

  const eventAcceptanceRate = stats?.totalEvents > 0
    ? Math.round((((stats?.totalEvents || 0) - (stats?.pendingEvents || 0)) / (stats?.totalEvents || 1)) * 100)
    : 0;

  const formatActivity = (type = '') => {
    const map = {
      EVENT_CREATE: `New event submitted for review`,
      EVENT_APPROVE: `An event was approved and is now live`,
      EVENT_UPDATE: `An event update is pending review`,
      EVENT_REJECT: `An event was rejected`,
      REGISTRATION_APPROVE: `A student registration was approved`,
      REGISTRATION_REJECT: `A student registration was rejected`,
      ADMIN_APPROVE: `A college admin was approved`,
      ADMIN_REJECT: `A college admin was rejected`,
      STUDENT_APPROVE: `A student account was approved`,
      COLLEGE_CREATE: `A new college was added`,
    };
    return map[type] || (type ? type.replace(/_/g, ' ').toLowerCase() : 'System update');
  };

  const activityIcon = (type = '') => {
    if (!type) return '*';
    if (type.includes('APPROVE')) return 'OK';
    if (type.includes('REJECT')) return 'X';
    if (type.includes('CREATE')) return '+';
    if (type.includes('UPDATE')) return '~';
    return '*';
  };

  const timeAgo = (date) => {
    if (!date) return "just now";
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + " minutes ago";
    if (hours < 24) return hours + " hours ago";
    return days + " days ago";
  };

  const activitySource = notifications.length > 0 ? notifications : (stats?.recentActivity || []);
  const majorActivities = activitySource
    .filter((activity) => {
      const type = String(activity.type || "").toUpperCase();
      if (!type) return false;


      if (type === "STUDENT_APPROVE" || type === "ADMIN_APPROVE" || type === "REGISTRATION_APPROVE") {
        return false;
      }

      return (
        type.includes("EVENT") ||
        type.includes("COLLEGE") ||
        type.includes("REJECT") ||
        type.includes("UPDATE") ||
        type.includes("DELETE") ||
        type.includes("CANCEL") ||
        type.includes("PAUSE") ||
        type.includes("ALERT")
      );
    })
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const platformAlerts = [
    ...(stats?.deadlineAlerts || []).map((event) => ({
      kind: "deadline",
      title: "Registration closing soon",
      detail: `${event.title} closes within 48 hours.`,
      target: `/event/${event._id}`,
    })),
    ...(stats?.capacityAlerts || []).map((event) => ({
      kind: "capacity",
      title: "High capacity usage",
      detail: `${event.title} is above 80% capacity.`,
      target: `/event/${event._id}`,
    })),
  ].slice(0, 8);

  const lowRatedColleges = [...(feedbackAnalytics?.perCollege || [])]
    .filter((row) => Number(row.avgRating || 0) > 0 && Number(row.avgRating || 0) < 2.5)
    .sort((a, b) => Number(a.avgRating || 0) - Number(b.avgRating || 0));

  const overviewStats = [
    {
      label: "Colleges",
      value: stats?.totalColleges || 0,
      meta: `${stats?.totalColleges || 0} active`,
      icon: Building2,
      tone: "indigo",
      action: () => navigate("/superadmin?tab=colleges"),
    },
    {
      label: "Admins",
      value: stats?.totalCollegeAdmins || 0,
      meta: `${stats?.pendingAdmins || 0} pending approval`,
      icon: ShieldCheck,
      tone: (stats?.pendingAdmins || 0) > 0 ? "amber" : "indigo",
      action: () => navigate("/superadmin?tab=approvals"),
    },
    {
      label: "Students",
      value: stats?.totalStudents || 0,
      meta: `${stats?.pendingStudents || 0} pending review`,
      icon: Users,
      tone: "slate",
      action: () => navigate("/superadmin?tab=users"),
    },
    {
      label: "Live Events",
      value: stats?.totalEvents || 0,
      meta: `${stats?.pendingEvents || 0} in queue`,
      icon: Calendar,
      tone: (stats?.pendingEvents || 0) > 0 ? "amber" : "indigo",
      action: () => navigate("/superadmin?tab=events"),
    },
    {
      label: "Registrations",
      value: stats?.totalRegistrations || 0,
      meta: `${stats?.registrationsThisMonth || 0} this month`,
      icon: Activity,
      tone: "indigo",
      action: () => navigate("/superadmin?tab=analytics"),
    },
    {
      label: "Pending Actions",
      value: totalApprovalQueue,
      meta: totalApprovalQueue > 0 ? "Needs attention" : "Queue is clear",
      icon: AlertTriangle,
      tone: totalApprovalQueue > 0 ? "rose" : "slate",
      action: () => navigate("/superadmin?tab=approvals"),
    },
  ];

  const overviewHealth = [
    { label: "Approval Rate", value: `${approvalRate}%`, detail: "approved registrations / total", icon: CheckCircle },
    { label: "Event Acceptance", value: `${eventAcceptanceRate}%`, detail: "approved events / total", icon: Calendar },
    { label: "Avg Registrations", value: `${avgRegistrationsPerEvent}`, detail: "average per live event", icon: UserCheck },
  ];

  const topCollegeRows = [...(feedbackAnalytics?.perCollege || [])]
    .sort((a, b) => (b.registrationsCount || 0) - (a.registrationsCount || 0))
    .slice(0, 5);

  if (loading || !stats || !analytics) return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-10 bg-slate-200 rounded-xl w-72" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-slate-100 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-slate-100 rounded-3xl" />
          <div className="h-72 bg-slate-100 rounded-3xl" />
        </div>
        <div className="h-64 bg-slate-100 rounded-3xl" />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
        {                    }
        <header className="flex flex-col gap-2 pb-3 border-b border-slate-100">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            {activeTab === 'overview' && 'Superadmin Dashboard'}
            {activeTab === 'alerts' && 'Platform Alerts'}
            {activeTab === 'monitoring' && 'Admin Monitoring'}
            {activeTab === 'moderation' && 'Event Moderation'}
            {activeTab === 'feedback-insights' && 'Feedback Insights'}
            {activeTab === 'governance-logs' && 'Governance Logs'}
            {activeTab === 'analytics' && 'Analytics'}
            {activeTab === 'colleges' && 'Colleges'}
            {activeTab === 'events' && 'Event Registry'}
            {activeTab === 'users' && 'Users'}
            {activeTab === 'approvals' && 'Approvals'}
          </h1>
          <p className="text-slate-500 font-medium text-sm">
            {activeTab === 'overview' && 'Overview of all colleges, events, and users.'}
            {activeTab === 'alerts' && 'System-wide risk and anomaly alerts requiring intervention.'}
            {activeTab === 'monitoring' && 'Operational view of college admin workload and approval queues.'}
            {activeTab === 'moderation' && 'Pending event decisions and quality signals for enforcement.'}
            {activeTab === 'feedback-insights' && 'Cross-college rating trends, response volume, and quality indicators.'}
            {activeTab === 'governance-logs' && 'Recent high-signal platform actions and governance-relevant events.'}
            {activeTab === 'analytics' && 'Registration trends, category distribution and college participation.'}
            {activeTab === 'colleges' && 'Manage all registered institutions on the platform.'}
            {activeTab === 'events' && 'Global registry of all campus events and their visibility.'}
            {activeTab === 'users' && 'Platform-wide user directory across all colleges.'}
            {activeTab === 'approvals' && 'Review and action pending college admin and event approval requests.'}
          </p>
        </header>

        {activeTab === "overview" && <AdminDashboardOverview {...{ analytics, formatActivity, lowRatedColleges, majorActivities, navigate, overviewHealth, overviewStats, platformAlerts, stats, timeAgo, topCollegeRows, totalApprovalQueue }} />}

        {activeTab === "alerts" && <AdminDashboardAlerts {...{ navigate, platformAlerts, platformSignals, signalsLoading, stats, totalApprovalQueue }} />}

        {activeTab === "monitoring" && <AdminDashboardMonitoring {...{ activeEventsRatio, adminApprovalRate, handleViewPendingAdmin, pendingAdmins, stats }} />}

        {activeTab === "moderation" && <AdminDashboardModeration {...{ eventAcceptanceRate, handleRemoveComment, handleViewPendingEvent, moderationComments, navigate, pendingEvents }} />}

        {activeTab === "feedback-insights" && <AdminDashboardFeedbackInsights {...{ feedbackAnalytics }} />}

        {activeTab === "governance-logs" && <AdminDashboardGovernanceLogs {...{ formatActivity, majorActivities, timeAgo }} />}

        {activeTab === "colleges" && <AdminDashboardColleges {...{ allColleges, collegeForm, collegeSearch, collegesLoading, creatingCollege, fetchColleges, handleCreateCollege, setCollegeForm, setCollegeSearch }} />}

        {activeTab === "events" && <AdminDashboardEvents {...{ allEvents, eventSearch, eventSort, handleToggleVisibility, setEventSearch, setEventSort }} />}

        {activeTab === "users" && <AdminDashboardUsers {...{ ROLE_LABEL, allUsers, fetchUsers, handleViewUser, setUserRoleFilter, setUserSearch, userRoleFilter, userSearch, usersLoading }} />}

        {activeTab === "analytics" && <AdminDashboardAnalytics {...{ COLORS, analytics, feedbackAnalytics }} />}

        {activeTab === "approvals" && <AdminDashboardApprovals {...{ handleApproveAdmin, handleApproveEvent, handleRejectAdmin, handleRejectEvent, handleViewPendingAdmin, handleViewPendingEvent, pendingAdmins, pendingEvents }} />}

        {selectionDetail.show && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/30 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-2xl max-h-[85vh] overflow-hidden flex flex-col animate-scale-up">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">
                    {selectionDetail.type === 'admin' ? 'Applicant Details' : selectionDetail.type === 'user' ? 'User Dossier' : 'Event Details'}
                  </h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Full authentication record</p>
                </div>
                <button onClick={() => setSelectionDetail({ show: false, type: null, data: null })} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <XCircle className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto no-scrollbar space-y-8">
                {selectionDetail.type === 'admin' || selectionDetail.type === 'user' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Full Name</p>
                        <p className="text-lg font-bold text-slate-900">{selectionDetail.data.firstName} {selectionDetail.data.lastName}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                        <p className="text-sm font-medium text-slate-600">{selectionDetail.data.email}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Phone Number</p>
                        <p className="text-sm font-medium text-slate-600">{selectionDetail.data.phone || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Account Role</p>
                        <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full uppercase tracking-widest">{ROLE_LABEL[selectionDetail.data.role] || selectionDetail.data.role}</span>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">College / Institution</p>
                        <p className="text-lg font-bold text-indigo-600">{selectionDetail.data.college?.name || selectionDetail.data.pendingCollegeName || 'UNASSIGNED'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{selectionDetail.data.role === 'student' ? 'Student ID Number' : 'Official ID Number'}</p>
                        <p className="text-sm font-black bg-slate-100 px-3 py-1 rounded-lg inline-block">{selectionDetail.data.officialId || selectionDetail.data.studentId || 'NOT PROVIDED'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Verification Status</p>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${selectionDetail.data.isApproved ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          {selectionDetail.data.isApproved ? 'Fully Verified' : 'Pending Approval'}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Registration Date</p>
                        <p className="text-sm font-medium text-slate-600">{new Date(selectionDetail.data.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="relative h-48 rounded-2xl overflow-hidden group">
                      <img src={selectionDetail.data.bannerImage || "/images/campus_life_professional.png"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                        <h4 className="text-2xl font-black text-white italic">{selectionDetail.data.title}</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                      <div className="space-y-4">
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Category</span> <span className="font-bold text-slate-900">{selectionDetail.data.category === 'other' ? (selectionDetail.data.customCategory || 'other') : selectionDetail.data.category}</span></p>
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Location</span> <span className="font-bold text-slate-900">{selectionDetail.data.location}</span></p>
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Organizer College</span> <span className="font-bold text-indigo-600">{selectionDetail.data.college?.name || 'N/A'}</span></p>
                      </div>
                      <div className="space-y-4">
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Start Date</span> <span className="font-bold text-slate-900">{new Date(selectionDetail.data.startDate).toLocaleString()}</span></p>
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">End Date</span> <span className="font-bold text-slate-900">{new Date(selectionDetail.data.endDate).toLocaleString()}</span></p>
                        <p><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Capacity</span> <span className="font-bold text-slate-900">{selectionDetail.data.maxParticipants || 'Unlimited'} Students</span></p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Description</p>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50 p-6 rounded-2xl">{selectionDetail.data.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Important Rules</p>
                        <ul className="space-y-2 text-xs text-slate-700">
                          {(selectionDetail.data.dosAndDonts || []).length ? selectionDetail.data.dosAndDonts.map((rule, idx) => <li key={`rule-${idx}`} className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-indigo-500" /> {rule}</li>) : <li>No rules provided</li>}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Requirements</p>
                        <ul className="space-y-2 text-xs text-slate-700">
                          {(selectionDetail.data.requirements || []).length ? selectionDetail.data.requirements.map((req, idx) => <li key={`req-${idx}`} className="flex items-center gap-2"><AlertCircle className="w-3 h-3 text-amber-500" /> {req}</li>) : <li>No requirements provided</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 p-8 border-t border-slate-100 bg-slate-50/30">
                <button onClick={() => setSelectionDetail({ show: false, type: null, data: null })} className="px-6 py-3 rounded-xl border border-slate-200 text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-colors">Close</button>
                {selectionDetail.type !== 'user' && (
                  <>
                    <button
                      onClick={() => {
                        if (selectionDetail.type === 'admin') handleRejectAdmin(selectionDetail.data._id);
                        else handleRejectEvent(selectionDetail.data._id);
                        setSelectionDetail({ show: false, type: null, data: null });
                      }}
                      className="px-6 py-3 rounded-xl border border-rose-200 bg-white text-xs font-black uppercase tracking-widest text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => {
                        if (selectionDetail.type === 'admin') handleApproveAdmin(selectionDetail.data._id);
                        else handleApproveEvent(selectionDetail.data._id);
                        setSelectionDetail({ show: false, type: null, data: null });
                      }}
                      className="px-6 py-3 rounded-xl bg-slate-900 text-xs font-black uppercase tracking-widest text-white hover:bg-slate-800 shadow-xl shadow-slate-200/50 transition-all active:scale-95"
                    >
                      Approve
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
        {rejectionModal.show && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-lg bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden animate-scale-up">
              <div className="px-8 py-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center border border-rose-100 shadow-sm">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 italic tracking-tight">Reject Application</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Please provide a reason for rejection.</p>
                  </div>
                </div>
                <button onClick={() => setRejectionModal({ show: false, id: null, type: null })} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rejection Reason</label>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${rejectionReason.length < 10 ? 'text-amber-500' : 'text-slate-400'}`}>
                      {rejectionReason.length}/500
                    </span>
                  </div>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value.slice(0, 500))}
                    placeholder="Provide a specific reason for the user..."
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
                    className="w-full sm:flex-1 py-4 bg-rose-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-100 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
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

export default AdminDashboard;
