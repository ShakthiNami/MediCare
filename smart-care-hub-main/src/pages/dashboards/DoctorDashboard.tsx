import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { StatsCard } from "@/components/cards/StatsCard";
import {
  Calendar,
  Users,
  FileText,
  Upload,
  Clock,
  Stethoscope,
  CheckCircle,
  Loader2
} from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { format } from "date-fns";

const DoctorDashboard = () => {
  const [userName, setUserName] = useState("Doctor");
  const [loading, setLoading] = useState(true);
  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        if (auth.currentUser) {
          // 1. Fetch Doctor's Name from 'users' collection
          const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
          if (userDoc.exists()) {
            setUserName(userDoc.data().name);
          }

          // 2. Fetch Today's Appointments (Mocking date filter for demo purposes)
          // In real app: where("date", ">=", startOfDay), where("date", "<=", endOfDay)
          const q = query(
            collection(db, "appointments"),
            where("doctorId", "==", auth.currentUser.uid)
          );

          const querySnapshot = await getDocs(q);
          const fetchedAppointments: any[] = [];

          querySnapshot.forEach((doc) => {
            const data = doc.data();
            // Simple check if it's "today" (skipping for demo to show all appointments as schedule)
            fetchedAppointments.push({
              id: doc.id,
              patient: data.userName || data.userEmail, // Use userName if available
              type: data.symptoms,
              time: data.time,
              status: data.status
            });
          });

          setTodaySchedule(fetchedAppointments);
        }
      } catch (error) {
        console.error("Error fetching doctor data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <DashboardLayout role="doctor" userName={userName}>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 via-healthcare-light-blue to-healthcare-light-green rounded-2xl p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Good Morning, {userName}! 🩺
          </h1>
          <p className="text-muted-foreground">
            You have {todaySchedule.length} appointments scheduled.
          </p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Today's Patients"
            value={todaySchedule.length.toString()}
            description="Scheduled today"
            icon={Users}
          />
          <StatsCard
            title="Total Patients"
            value="248" // Placeholder until we have a real patient count
            trend={{ value: "12 this week", positive: true }}
            icon={Users}
          />
          <StatsCard
            title="Pending Reports"
            value="3" // Placeholder
            description="Awaiting upload"
            icon={FileText}
          />
          <StatsCard
            title="Consultations"
            value="1,240"
            description="This year"
            icon={Stethoscope}
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard
              title="Today's Schedule"
              description="View and manage today's appointments"
              icon={Calendar}
              href="/doctor/schedule"
            />
            <DashboardCard
              title="Patient Records"
              description="Access patient medical history"
              icon={Users}
              href="/doctor/patients"
            />
            <DashboardCard
              title="Upload Reports"
              description="Add lab results and prescriptions"
              icon={Upload}
              href="/doctor/reports"
            />
            <DashboardCard
              title="Prescriptions"
              description="Write and manage prescriptions"
              icon={FileText}
              href="/doctor/prescriptions"
            />
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-card rounded-xl border p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Today's Schedule</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{format(new Date(), "MMMM d, yyyy")}</span>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : todaySchedule.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
              No appointments found.
            </div>
          ) : (
            <div className="space-y-3">
              {todaySchedule.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    {apt.status === "completed" ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Users className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{apt.patient}</p>
                    <p className="text-sm text-muted-foreground">{apt.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{apt.time}</p>
                    <span className={`inline-block text-xs px-2 py-1 rounded-full capitalize ${getStatusColor(apt.status)}`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
