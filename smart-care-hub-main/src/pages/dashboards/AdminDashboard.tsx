import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { StatsCard } from "@/components/cards/StatsCard";
import { 
  Users, 
  Building2, 
  BarChart3, 
  Settings,
  TrendingUp,
  Activity,
  DollarSign,
  UserCheck
} from "lucide-react";

const recentActivity = [
  { id: 1, action: "New patient registered", user: "John Smith", time: "10 mins ago" },
  { id: 2, action: "Doctor account approved", user: "Dr. Emily Chen", time: "1 hour ago" },
  { id: 3, action: "Staff account created", user: "Sarah Williams", time: "2 hours ago" },
  { id: 4, action: "Department updated", user: "Cardiology", time: "3 hours ago" },
  { id: 5, action: "System backup completed", user: "System", time: "5 hours ago" },
];

const departmentStats = [
  { name: "Cardiology", patients: 1250, doctors: 12, rating: 4.8 },
  { name: "Neurology", patients: 980, doctors: 8, rating: 4.7 },
  { name: "Orthopedics", patients: 1100, doctors: 10, rating: 4.9 },
  { name: "Pediatrics", patients: 850, doctors: 6, rating: 4.6 },
];

const AdminDashboard = () => {
  return (
    <DashboardLayout role="admin" userName="Admin User">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 via-healthcare-light-blue to-healthcare-light-green rounded-2xl p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Admin Dashboard 🏥
          </h1>
          <p className="text-muted-foreground">
            Complete system overview and management
          </p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Patients"
            value="12,458"
            trend={{ value: "8% increase", positive: true }}
            icon={Users}
          />
          <StatsCard
            title="Active Doctors"
            value="248"
            trend={{ value: "12 new this month", positive: true }}
            icon={UserCheck}
          />
          <StatsCard
            title="Revenue (Monthly)"
            value="$1.2M"
            trend={{ value: "15% increase", positive: true }}
            icon={DollarSign}
          />
          <StatsCard
            title="Departments"
            value="32"
            description="All operational"
            icon={Building2}
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Management</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard
              title="User Management"
              description="Manage patients, doctors, and staff"
              icon={Users}
              href="/admin/users"
            />
            <DashboardCard
              title="Departments"
              description="Configure hospital departments"
              icon={Building2}
              href="/admin/departments"
            />
            <DashboardCard
              title="Reports & Analytics"
              description="View performance metrics"
              icon={BarChart3}
              href="/admin/reports"
            />
            <DashboardCard
              title="System Settings"
              description="Configure system preferences"
              icon={Settings}
              href="/admin/settings"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Department Performance */}
          <div className="bg-card rounded-xl border p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Department Performance</h2>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {departmentStats.map((dept) => (
                <div key={dept.name} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{dept.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {dept.patients.toLocaleString()} patients • {dept.doctors} doctors
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm font-medium text-healthcare-green">
                      <span>★</span>
                      <span>{dept.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-card rounded-xl border p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
              <Activity className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary mt-0.5">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Overview */}
        <div className="bg-card rounded-xl border p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">System Overview</h2>
            <Settings className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">99.9%</p>
              <p className="text-sm text-muted-foreground mt-1">System Uptime</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-healthcare-green">45ms</p>
              <p className="text-sm text-muted-foreground mt-1">Avg Response Time</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-healthcare-blue">2.4TB</p>
              <p className="text-sm text-muted-foreground mt-1">Data Storage Used</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-foreground">156</p>
              <p className="text-sm text-muted-foreground mt-1">Active Sessions</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
