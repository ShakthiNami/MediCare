import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, CheckCircle, XCircle, MoreVertical } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { format } from "date-fns";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DoctorSchedule = () => {
    const [userName, setUserName] = useState("Doctor");
    const [appointments, setAppointments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!auth.currentUser) return;
            try {
                // Fetch Doctor Name
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) setUserName(userDoc.data().name);

                // Fetch Appointments
                const q = query(
                    collection(db, "appointments"),
                    where("doctorId", "==", auth.currentUser.uid)
                );
                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                // Sort by Date/Time
                data.sort((a: any, b: any) => {
                    const dateA = new Date(a.date).getTime();
                    const dateB = new Date(b.date).getTime();
                    return dateA - dateB;
                });

                setAppointments(data);
            } catch (error) {
                console.error("Error fetching schedule", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            await updateDoc(doc(db, "appointments", id), { status: newStatus });
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
            toast.success(`Appointment marked as ${newStatus}`);
        } catch (e) {
            toast.error("Failed to update status");
        }
    };

    return (
        <DashboardLayout role="doctor" userName={userName}>
            <div className="space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Schedule</h1>
                    <p className="text-muted-foreground">Manage your upcoming appointments.</p>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : appointments.length === 0 ? (
                    <Card className="text-center py-12">
                        <div className="flex justify-center mb-4">
                            <Calendar className="h-12 w-12 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium">No appointments scheduled</h3>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {appointments.map((apt) => (
                            <Card key={apt.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="bg-primary/10 p-3 rounded-full">
                                        <User className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{apt.userName || apt.userEmail}</h3>
                                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                {format(new Date(apt.date), "MMM d, yyyy")}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {apt.time}
                                            </span>
                                        </div>
                                        <p className="text-sm mt-2 font-medium text-foreground">
                                            Symptom: <span className="text-muted-foreground font-normal">{apt.symptoms}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                                    <Badge variant={apt.status === "completed" ? "secondary" : apt.status === "cancelled" ? "destructive" : "default"} className="capitalize">
                                        {apt.status}
                                    </Badge>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleStatusUpdate(apt.id, "completed")}>
                                                <CheckCircle className="mr-2 h-4 w-4" /> Mark Completed
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleStatusUpdate(apt.id, "cancelled")}>
                                                <XCircle className="mr-2 h-4 w-4" /> Cancel Appointment
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default DoctorSchedule;
