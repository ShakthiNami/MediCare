import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardCard } from "@/components/cards/DashboardCard";
import { StatsCard } from "@/components/cards/StatsCard";
import {
  Calendar,
  ClipboardList,
  FileText,
  CreditCard,
  Bell,
  Clock,
  Loader2,
  Sparkles,
  AlertTriangle
} from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc, getCountFromServer } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { format, differenceInMonths } from "date-fns";

const PatientDashboard = () => {
  const [userName, setUserName] = useState("Patient");
  const [loading, setLoading] = useState(true);
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [labReports, setLabReports] = useState<any[]>([]);
  const [healthAlerts, setHealthAlerts] = useState<string[]>([]);

  // Valid Stats
  const [stats, setStats] = useState({
    prescriptions: 0,
    labReports: 0, // Placeholder
    pendingBillsCount: 0,
    pendingBillsAmount: 0
  });

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        if (auth.currentUser) {
          const userId = auth.currentUser.uid;

          // 1. Fetch Patient's Name from 'users' collection
          const userDoc = await getDoc(doc(db, "users", userId));
          if (userDoc.exists()) {
            setUserName(userDoc.data().name);
          }

          // 2. Fetch Upcoming Appointments
          const aptQ = query(
            collection(db, "appointments"),
            where("userId", "==", userId)
          );
          const aptSnapshot = await getDocs(aptQ);
          const fetchedAppointments: any[] = [];
          const pastAppointments: any[] = [];

          aptSnapshot.forEach((doc) => {
            const data = doc.data();
            const apptDate = new Date(data.date);

            if (data.status === "pending") {
              fetchedAppointments.push({
                id: doc.id,
                doctor: data.doctorName || "Unknown Doctor",
                specialty: data.doctorSpecialty || "Specialist",
                date: format(apptDate, "MMM d, yyyy"),
                time: data.time,
                status: data.status
              });
            }

            if (data.status === "completed") {
              pastAppointments.push({ date: apptDate, specialty: data.doctorSpecialty });
            }
          });
          setUpcomingAppointments(fetchedAppointments);

          // 3. Predictive Health Alerts Logic
          const alerts: string[] = [];
          const dentalAppt = pastAppointments
            .filter(a => a.specialty?.toLowerCase().includes("dentist"))
            .sort((a, b) => b.date.getTime() - a.date.getTime())[0];

          if (!dentalAppt || differenceInMonths(new Date(), dentalAppt.date) > 6) {
            alerts.push("It's been over 6 months! Time to book a Dental Checkup.");
          }

          const generalAppt = pastAppointments
            .filter(a => a.specialty?.toLowerCase().includes("general"))
            .sort((a, b) => b.date.getTime() - a.date.getTime())[0];

          if (!generalAppt || differenceInMonths(new Date(), generalAppt.date) > 12) {
            alerts.push("An annual General Checkup is recommended.");
          }
          setHealthAlerts(alerts);

          // 4. Fetch Prescriptions Count
          const presQ = query(
            collection(db, "prescriptions"),
            where("patientId", "==", userId)
          );
          const presSnapshot = await getDocs(presQ);
          const presCount = presSnapshot.size;

          // 5. Fetch Bills (Count and Amount)
          const billsQ = query(
            collection(db, "bills"),
            where("patientId", "==", userId),
            where("status", "==", "pending")
          );
          const billsSnapshot = await getDocs(billsQ);
          let totalAmount = 0;
          billsSnapshot.forEach(doc => {
            totalAmount += (doc.data().amount || 0);
          });

          // 6. Fetch Lab Reports
          const labsQ = query(
            collection(db, "lab_reports"),
            where("patientId", "==", userId)
          );
          const labsSnapshot = await getDocs(labsQ);
          const fetchedLabs = labsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setLabReports(fetchedLabs);

          setStats({
            prescriptions: presCount,
            labReports: labsSnapshot.size,
            pendingBillsCount: billsSnapshot.size,
            pendingBillsAmount: totalAmount
          });
        }
      } catch (error) {
        console.error("Error fetching patient data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, []);

  // Helper to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <DashboardLayout role="patient" userName={userName}>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 via-healthcare-light-blue to-healthcare-light-green rounded-2xl p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Welcome back, {userName}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your health dashboard
          </p>
        </div>

        {/* Predictive Alerts Widget */}
        {healthAlerts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-800">Health Insights</h3>
              <ul className="list-disc list-inside text-sm text-amber-700 mt-1 space-y-1">
                {healthAlerts.map((alert, index) => (
                  <li key={index}>{alert}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Upcoming Appointments"
            value={upcomingAppointments.length.toString()}
            description={upcomingAppointments.length > 0 ? "Next: Check list" : "None scheduled"}
            icon={Calendar}
          />
          <StatsCard
            title="Prescriptions"
            value={stats.prescriptions.toString()}
            description="Total issued"
            icon={FileText}
          />
          <StatsCard
            title="Lab Reports"
            value={stats.labReports.toString()}
            description={stats.labReports > 0 ? "Reports available" : "No reports yet"}
            icon={ClipboardList}
          />
          <StatsCard
            title="Pending Bills"
            value={formatCurrency(stats.pendingBillsAmount)}
            description={`${stats.pendingBillsCount} invoice(s) due`}
            icon={CreditCard}
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard
              title="Book Appointment"
              description="Schedule a new appointment with a doctor"
              icon={Calendar}
              href="/patient/book"
            />
            <DashboardCard
              title="Health AI"
              description="Check symptoms & analyze reports"
              icon={Sparkles}
              href="/patient/ai-assistant"
            />
            <DashboardCard
              title="Prescriptions"
              description="View prescriptions and request refills"
              icon={FileText}
              href="/patient/prescriptions"
            />
            <DashboardCard
              title="Billing"
              description="View bills and make payments"
              icon={CreditCard}
              href="/patient/billing"
            />
          </div>
        </div>

        {/* Appointments & Notifications */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <div className="bg-card rounded-xl border p-6 card-shadow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Upcoming Appointments</h2>
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            {loading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="text-center p-4 text-muted-foreground">
                No upcoming appointments.
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((apt) => (
                  <div key={apt.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{apt.doctor}</p>
                      <p className="text-sm text-muted-foreground">{apt.specialty}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">{apt.date}</p>
                      <p className="text-sm text-muted-foreground">{apt.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Emergency SOS Profile */}
          <div className="bg-red-50 rounded-xl border-2 border-red-200 p-6 card-shadow animate-pulse-slow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-red-800 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                Emergency SOS Profile
              </h2>
              <div className="px-3 py-1 bg-red-200 text-red-800 text-sm font-bold rounded-full animate-pulse">
                SOS ACTIVE
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border border-red-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Blood Type</p>
                  <p className="text-3xl font-black text-red-600">O+</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-red-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Allergies</p>
                  <p className="text-lg font-bold text-red-800">Penicillin, Peanuts</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border border-red-100 shadow-sm">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Emergency Contacts</p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                      <span className="font-bold">1</span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Jane Doe (Wife)</p>
                      <p className="text-red-700 font-mono font-medium">+91 98765 43210</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                      <span className="font-bold">2</span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Dr. Smith (Cardiologist)</p>
                      <p className="text-red-700 font-mono font-medium">+91 102 108 100</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <p className="text-xs text-red-500 font-medium">
                  Show this screen to first responders in case of emergency.
                </p>
              </div>
            </div>
          </div>

          {/* Recent Lab Reports Section */}
          {labReports.length > 0 && (
            <div className="bg-card rounded-xl border p-6 card-shadow">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">Recent Lab Reports</h2>
                <ClipboardList className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {labReports.map((report) => (
                  <div key={report.id} className="p-4 border rounded-lg bg-muted/30 flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{report.title}</h4>
                        <p className="text-sm text-muted-foreground">Dr. {report.doctorName}</p>
                        <p className="text-xs text-muted-foreground/80 mt-1">
                          {report.date ? format(new Date(report.date), "MMM d, yyyy") : "Date Unknown"}
                        </p>
                      </div>
                    </div>
                    <div className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                      Available
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
