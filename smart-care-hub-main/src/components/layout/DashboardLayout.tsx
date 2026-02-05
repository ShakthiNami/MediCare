import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Heart,
  Menu,
  X,
  Home,
  Calendar,
  FileText,
  CreditCard,
  Users,
  ClipboardList,
  Building2,
  BarChart3,
  Settings,
  LogOut,
  User,
  Stethoscope,
  Upload,
  BedDouble,
  CheckSquare,
  Sparkles,
  Activity,
  FlaskConical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
  role: "patient" | "doctor" | "staff" | "admin";
  userName: string;
}

const roleConfig = {
  patient: {
    title: "Patient Portal",
    links: [
      { name: "Dashboard", href: "/patient", icon: Home },
      { name: "Book Appointment", href: "/patient/book", icon: Calendar },
      { name: "My Appointments", href: "/patient/appointments", icon: ClipboardList },
      { name: "Lab Reports", href: "/patient/labs", icon: FlaskConical }, // Added Link
      { name: "Prescriptions", href: "/patient/prescriptions", icon: FileText },
      { name: "Billing", href: "/patient/billing", icon: CreditCard },
      { name: "Health AI", href: "/patient/ai-assistant", icon: Sparkles },
      { name: "Wellness Tracker", href: "/patient/wellness", icon: Activity },
    ],
  },
  doctor: {
    title: "Doctor Portal",
    links: [
      { name: "Dashboard", href: "/doctor", icon: Home },
      { name: "Today's Schedule", href: "/doctor/schedule", icon: Calendar },
      { name: "Patients", href: "/doctor/patients", icon: Users },
      { name: "Upload Reports", href: "/doctor/reports", icon: Upload },
      { name: "Prescriptions", href: "/doctor/prescriptions", icon: Stethoscope },
    ],
  },
  staff: {
    title: "Staff Portal",
    links: [
      { name: "Dashboard", href: "/staff", icon: Home },
      { name: "Appointments", href: "/staff/appointments", icon: Calendar },
      { name: "Admissions", href: "/staff/admissions", icon: Users },
      { name: "Ward Status", href: "/staff/wards", icon: BedDouble },
      { name: "Tasks", href: "/staff/tasks", icon: CheckSquare },
    ],
  },
  admin: {
    title: "Admin Portal",
    links: [
      { name: "Dashboard", href: "/admin", icon: Home },
      { name: "User Management", href: "/admin/users", icon: Users },
      { name: "Departments", href: "/admin/departments", icon: Building2 },
      { name: "Reports", href: "/admin/reports", icon: BarChart3 },
      { name: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
};

export const DashboardLayout = ({ children, role, userName }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const config = roleConfig[role];

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Heart className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold">MediCare</span>
        </Link>
        <button onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 w-64 transform border-r bg-card transition-transform duration-200 lg:translate-x-0 lg:static",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="hidden lg:flex h-16 items-center gap-2 border-b px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Heart className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">MediCare</span>
            </div>

            {/* Role Title */}
            <div className="px-6 py-4 border-b">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {config.title}
              </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1">
                {config.links.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.href;
                  return (
                    <Link
                      key={link.name}
                      to={link.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* User Section */}
            <div className="border-t p-4">
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{userName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{role}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                className="w-full justify-start mt-2 text-muted-foreground"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-foreground/20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 lg:p-8 p-4 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
};
