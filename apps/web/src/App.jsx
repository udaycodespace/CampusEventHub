import { Toaster } from "react-hot-toast";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./features/auth/pages/Login";
import LandingPage from "./features/landing/pages/LandingPage";
import Register from "./features/auth/pages/Register";
import StudentDashboard from "./features/dashboard/pages/StudentDashboard";
import CollegeAdminDashboard from "./features/dashboard/pages/CollegeAdminDashboard";
import AdminDashboard from "./features/dashboard/pages/AdminDashboard";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import ChangePassword from "./features/account/pages/ChangePassword";
import CreateEvent from "./features/events/pages/CreateEvent";
import EditEvent from "./features/events/pages/EditEvent";
import ManageEvents from "./features/events/pages/ManageEvents";
import EventRegistrations from "./features/events/pages/EventRegistrations";
import EventDetail from "./features/events/pages/EventDetail";
import EmailVerification from "./features/auth/pages/EmailVerification";
import VerifyEmail from "./features/auth/pages/VerifyEmail";
import DeleteAccount from "./features/account/pages/DeleteAccount";
import ResendVerification from "./features/auth/pages/ResendVerification";
import Policies from "./features/legal/pages/Policies";
import PrivacyTerms from "./features/legal/pages/PrivacyTerms";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./features/system/pages/NotFound";
import Profile from "./features/account/pages/Profile";
import NotMe from "./features/auth/pages/NotMe";
import StudentApprovals from "./features/dashboard/pages/StudentApprovals";

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" reverseOrder={false} />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/delete-account/:token" element={<DeleteAccount />} />
          <Route path="/resend-verification" element={<ResendVerification />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/privacy-terms" element={<PrivacyTerms />} />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute role={["student", "admin"]}>
                <ChangePassword />
              </ProtectedRoute>
            }
          />
          <Route path="/not-me" element={<NotMe />} />
          <Route
            path="/admin/student-approvals"
            element={
              <ProtectedRoute role="college_admin">
                <StudentApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-event"
            element={
              <ProtectedRoute role="college_admin">
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-events"
            element={
              <ProtectedRoute role="college_admin">
                <ManageEvents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/event-registrations/:id"
            element={
              <ProtectedRoute role="college_admin">
                <EventRegistrations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-event/:id"
            element={
              <ProtectedRoute role="college_admin">
                <EditEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/campus-feed"
            element={
              <ProtectedRoute role={["student", "college_admin"]}>
                <StudentDashboard view="alias" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard view="dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/explore"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard view="explore" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-events"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard view="my-events" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/activity"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard view="activity" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={<Navigate to="/student/dashboard" replace />}
          />
          <Route
            path="/students"
            element={<Navigate to="/student/dashboard" replace />}
          />
          <Route
            path="/student-dashboard"
            element={<Navigate to="/student/dashboard" replace />}
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/event/:id"
            element={
              <ProtectedRoute role={["student", "college_admin", "admin"]}>
                <EventDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="college_admin">
                <CollegeAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/college-admin"
            element={<Navigate to="/admin" replace />}
          />
          <Route
            path="/college_admin"
            element={<Navigate to="/admin" replace />}
          />
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin"
            element={<Navigate to="/superadmin" replace />}
          />
          <Route
            path="/super_admin"
            element={<Navigate to="/superadmin" replace />}
          />
          {                             }
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
