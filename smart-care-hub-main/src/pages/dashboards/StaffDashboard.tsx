import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { StatsCard } from "@/components/cards/StatsCard";
import { 
  Calendar, 
  Users, 
  BedDouble, 
  CheckSquare,
  Clock,
  UserPlus,
  UserMinus,
  Activity
} from "lucide-react";

const recentAdmissions = [
  { id: 1, patient: "John Smith", room: "Room 302", doctor: "Dr. Johnson", time: "2 hours ago" },
  { id: 2, patient: "Mary Williams", room: "Room 415", doctor: "Dr. Chen", time: "5 hours ago" },
  { id: 3, patient: "David Brown", room: "ICU-2", doctor: "Dr. Patel", time: "Yesterday" },
];

const tasks = [
  { id: 1, task: "Update patient records for Ward A", priority: "high", status: "pending" },
  { id: 2, task: "Prepare discharge papers for Room 302", priority: "medium", status: "pending" },
  { id: 3, task: "Schedule cleaning for Room 215", priority: "low", status: "completed" },
  { id: 4, task: "Verify insurance for new admissions", priority: "high", status: "in-progress" },
];

const wardStatus = [
  { name: "General Ward", total: 50, occupied: 42, available: 8 },
  { name: "ICU", total: 10, occupied: 8, available: 2 },
  { name: "Pediatrics", total: 20, occupied: 15, available: 5 },
  { name: "Maternity", total: 15, occupied: 12, available: 3 },
];

const StaffDashboard = () => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-destructive/10 text-destructive";
      case "medium":
        return "bg-healthcare-blue/10 text-healthcare-blue";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <DashboardLayout role="staff" userName="Emily Davis">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 via-healthcare-light-blue to-healthcare-light-green rounded-2xl p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Welcome, Emily! 📋
          </h1>
          <p className="text-muted-foreground">
            Here's your daily operations overview
          </p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Today's Appointments"
            value="45"
            description="8 pending check-in"
            icon={Calendar}
          />
          <StatsCard
            title="Admissions Today"
            value="12"
            icon={UserPlus}
            trend={{ value: "3 more than yesterday", positive: true }}
          />
          <StatsCard
            title="Discharges Today"
            value="8"
            icon={UserMinus}
          />
          <StatsCard
            title="Available Beds"
            value="18"
            description="Across all wards"
            icon={BedDouble}
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard
              title="Manage Appointments"
              description="View and update appointment status"
              icon={Calendar}
              href="/staff/appointments"
            />
            <DashboardCard
              title="Admissions"
              description="Process new patient admissions"
              icon={Users}
              href="/staff/admissions"
            />
            <DashboardCard
              title="Ward Status"
              description="Check room and bed availability"
              icon={BedDouble}
              href="/staff/wards"
            />
            <DashboardCard
              title="Daily Tasks"
              description="View and complete assigned tasks"
              icon={CheckSquare}
              href="/staff/tasks"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Ward Status */}
          <div className="bg-card rounded-xl border p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Ward Status</h2>
              <Activity className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {wardStatus.map((ward) => (
                <div key={ward.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{ward.name}</span>
                    <span className="text-muted-foreground">
                      {ward.occupied}/{ward.total} occupied
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${(ward.occupied / ward.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Admissions */}
          <div className="bg-card rounded-xl border p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Recent Admissions</h2>
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {recentAdmissions.map((admission) => (
                <div key={admission.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <UserPlus className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{admission.patient}</p>
                    <p className="text-sm text-muted-foreground">{admission.room} • {admission.doctor}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{admission.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-card rounded-xl border p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Today's Tasks</h2>
            <CheckSquare className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center gap-4 p-4 rounded-lg ${
                  task.status === "completed" ? "bg-muted/30" : "bg-muted/50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.status === "completed"}
                  className="h-5 w-5 rounded border-input"
                  readOnly
                />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${task.status === "completed" ? "text-muted-foreground line-through" : "text-foreground"}`}>
                    {task.task}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StaffDashboard;
