import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, User, Loader2, AlertCircle } from "lucide-react";
import { collection, query, where, getDocs, orderBy, doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { format } from "date-fns";

interface Appointment {
    id: string;
    doctorName: string;
    doctorSpecialty: string;
    date: string;
    time: string;
    status: "pending" | "confirmed" | "cancelled" | "completed";
    symptoms: string;
}

const MyAppointments = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [userName, setUserName] = useState("Patient");

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                if (auth.currentUser) {
                    // 1. Fetch User Name
                    try {
                        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                        if (userDoc.exists()) {
                            setUserName(userDoc.data().name);
                        }
                    } catch (e) {
                        console.error("Error fetching user profile", e);
                    }
                }

                // For testing, we might need to fetch all or filter by the dummy user ID used in booking
                // In a real app with Auth, use: auth.currentUser?.uid
                const userId = auth.currentUser?.uid || "guest_user";

                const q = query(
                    collection(db, "appointments"),
                    where("userId", "==", userId)
                    // orderBy("date", "desc") // Requires an index in Firestore, might fail initially without it
                );

                const querySnapshot = await getDocs(q);
                const fetchedAppointments: Appointment[] = [];

                querySnapshot.forEach((doc) => {
                    fetchedAppointments.push({ id: doc.id, ...doc.data() } as Appointment);
                });

                // Client-side sort to avoid index requirement for now
                fetchedAppointments.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                setAppointments(fetchedAppointments);
            } catch (err) {
                console.error("Error fetching appointments:", err);
                setError("Failed to load appointments.");
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "confirmed": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
            case "pending": return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
            case "cancelled": return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
            default: return "bg-gray-500/10 text-gray-500";
        }
    };

    return (
        <DashboardLayout role="patient" userName={userName}>
            <div className="space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">My Appointments</h1>
                    <p className="text-muted-foreground">
                        View and track your scheduled visits
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center p-8 text-red-500 bg-red-50 rounded-lg">
                        <AlertCircle className="h-5 w-5 mr-2" />
                        <p>{error}</p>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="text-center p-12 bg-card rounded-xl border border-dashed">
                        <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium text-foreground">No appointments found</h3>
                        <p className="text-muted-foreground">
                            You haven't booked any appointments yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {appointments.map((appointment) => (
                            <Card key={appointment.id} className="card-shadow hover:shadow-md transition-shadow">
                                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl font-bold text-primary">
                                            {appointment.doctorName}
                                        </CardTitle>
                                        <p className="text-sm font-medium text-muted-foreground">
                                            {appointment.doctorSpecialty}
                                        </p>
                                    </div>
                                    <Badge variant="outline" className={getStatusColor(appointment.status)}>
                                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                                    </Badge>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid sm:grid-cols-3 gap-4 mt-4">
                                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                                            <div className="p-2 rounded-full bg-primary/10 text-primary">
                                                <Calendar className="h-4 w-4" />
                                            </div>
                                            <span>{format(new Date(appointment.date), "MMMM d, yyyy")}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                                            <div className="p-2 rounded-full bg-primary/10 text-primary">
                                                <Clock className="h-4 w-4" />
                                            </div>
                                            <span>{appointment.time}</span>
                                        </div>
                                        {/* Placeholder for location or other details if needed */}
                                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                                            <div className="p-2 rounded-full bg-primary/10 text-primary">
                                                <User className="h-4 w-4" />
                                            </div>
                                            <span className="truncate max-w-[150px]">
                                                {appointment.symptoms || "Regular Checkup"}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyAppointments;
