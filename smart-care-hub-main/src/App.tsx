import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Pages
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

// Dashboard Pages
import PatientDashboard from "./pages/dashboards/PatientDashboard";
import BookAppointment from "./pages/BookAppointment";
import MyAppointments from "./pages/MyAppointments";
import PatientLabs from "@/pages/PatientLabs";
import PatientPrescriptions from "./pages/PatientPrescriptions";
import PatientBilling from "@/pages/PatientBilling";
import HealthAI from "@/pages/HealthAI";
import HealthWellness from "@/pages/HealthWellness";
import DoctorDashboard from "./pages/dashboards/DoctorDashboard";
import DoctorPrescriptions from "./pages/DoctorPrescriptions";
import DoctorSchedule from "@/pages/DoctorSchedule";
import DoctorPatients from "@/pages/DoctorPatients";
import DoctorReports from "@/pages/DoctorReports";
import StaffDashboard from "./pages/dashboards/StaffDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Patient Dashboard Routes */}
          <Route path="/patient/book" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<MyAppointments />} />
          <Route path="/patient/labs" element={<PatientLabs />} />
          <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
          <Route path="/patient/billing" element={<PatientBilling />} />
          <Route path="/patient/ai-assistant" element={<HealthAI />} />
          <Route path="/patient/wellness" element={<HealthWellness />} />
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/*" element={<PatientDashboard />} />

          {/* Doctor Dashboard Routes */}
          <Route path="/doctor/schedule" element={<DoctorSchedule />} />
          <Route path="/doctor/patients" element={<DoctorPatients />} />
          <Route path="/doctor/reports" element={<DoctorReports />} />
          <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/*" element={<DoctorDashboard />} />

          {/* Staff Dashboard Routes */}
          <Route path="/staff" element={<StaffDashboard />} />
          <Route path="/staff/*" element={<StaffDashboard />} />

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/*" element={<AdminDashboard />} />

          {/* Catch-all Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
