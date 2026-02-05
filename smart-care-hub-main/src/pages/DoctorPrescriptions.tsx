import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Calendar, User, Clock, FileText, Loader2, Pill, CheckCircle } from "lucide-react";
import { collection, query, where, getDocs, addDoc, updateDoc, doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { format } from "date-fns";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Appointment {
    id: string;
    userId: string;
    userEmail: string;
    userName?: string; // Added field
    date: string;
    time: string;
    symptoms: string;
    status: string;
    notes?: string;
    doctorId: string;
}

const DoctorPrescriptions = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [doctorName, setDoctorName] = useState("Doctor");
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [prescriptionData, setPrescriptionData] = useState({
        medications: "",
        instructions: "",
        diagnosis: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!auth.currentUser) {
                    navigate("/login");
                    return;
                }

                // 1. Fetch Doctor Name
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) {
                    setDoctorName(userDoc.data().name);
                }

                const doctorId = auth.currentUser.uid;

                // 2. Query appointments
                const q = query(
                    collection(db, "appointments"),
                    where("doctorId", "==", doctorId)
                );

                const querySnapshot = await getDocs(q);
                const fetchedAppointments: Appointment[] = [];

                querySnapshot.forEach((doc) => {
                    fetchedAppointments.push({ id: doc.id, ...doc.data() } as Appointment);
                });

                fetchedAppointments.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                setAppointments(fetchedAppointments);
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handlePrescriptionSubmit = async () => {
        if (!selectedAppointment || !auth.currentUser) return;
        if (!prescriptionData.medications || !prescriptionData.instructions) {
            toast.error("Please fill in medications and instructions");
            return;
        }

        setSubmitting(true);
        try {
            // 1. Add to 'prescriptions' collection
            await addDoc(collection(db, "prescriptions"), {
                appointmentId: selectedAppointment.id,
                patientId: selectedAppointment.userId,
                patientEmail: selectedAppointment.userEmail,
                patientName: selectedAppointment.userName || selectedAppointment.userEmail, // Save Patient Name
                doctorId: auth.currentUser.uid,
                doctorName: doctorName, // Use Real Doctor Name
                medications: prescriptionData.medications,
                instructions: prescriptionData.instructions,
                diagnosis: prescriptionData.diagnosis,
                date: new Date().toISOString(),
                status: "active",
            });

            // 2. Update appointment status to 'completed'
            const appointmentRef = doc(db, "appointments", selectedAppointment.id);
            await updateDoc(appointmentRef, {
                status: "completed"
            });

            // Update local state
            setAppointments(prev => prev.map(app =>
                app.id === selectedAppointment.id ? { ...app, status: "completed" } : app
            ));

            toast.success("Prescription sent successfully!");
            setIsModalOpen(false);
            setPrescriptionData({ medications: "", instructions: "", diagnosis: "" });
        } catch (error) {
            console.error("Error sending prescription:", error);
            toast.error("Failed to send prescription");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout role="doctor" userName={doctorName}>
            <div className="space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">Prescription Management</h1>
                    <p className="text-muted-foreground">
                        Manage patient appointments and issue prescriptions
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="text-center p-12 bg-card rounded-xl border border-dashed">
                        <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium text-foreground">No appointments found</h3>
                        <p className="text-muted-foreground">
                            You don't have any appointments to manage yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {appointments.map((appointment) => (
                            <Card key={appointment.id} className="card-shadow">
                                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                                            {/* Priority: UserName -> UserEmail */}
                                            {appointment.userName || appointment.userEmail}
                                        </CardTitle>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                {format(new Date(appointment.date), "MMM d, yyyy")}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {appointment.time}
                                            </div>
                                        </div>
                                    </div>
                                    <Badge variant={appointment.status === "completed" ? "secondary" : "default"}>
                                        {appointment.status}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="py-4">
                                    <div className="bg-muted/30 p-3 rounded-md space-y-2">
                                        <p className="text-sm font-medium text-foreground">Reported Symptoms:</p>
                                        <p className="text-sm text-muted-foreground">{appointment.symptoms}</p>
                                        {appointment.notes && (
                                            <>
                                                <p className="text-sm font-medium text-foreground mt-2">Notes:</p>
                                                <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    {appointment.status === "completed" ? (
                                        <Button variant="outline" className="w-full cursor-default" disabled>
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Prescription Sent
                                        </Button>
                                    ) : (
                                        <Dialog open={isModalOpen && selectedAppointment?.id === appointment.id} onOpenChange={(open) => {
                                            setIsModalOpen(open);
                                            if (open) setSelectedAppointment(appointment);
                                        }}>
                                            <DialogTrigger asChild>
                                                <Button className="w-full">
                                                    <FileText className="mr-2 h-4 w-4" />
                                                    Write Prescription
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[500px]">
                                                <DialogHeader>
                                                    <DialogTitle>Issue Prescription</DialogTitle>
                                                    <p className="text-sm text-muted-foreground">
                                                        For patient: {appointment.userName || appointment.userEmail}
                                                    </p>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="diagnosis">Diagnosis</Label>
                                                        <Input
                                                            id="diagnosis"
                                                            placeholder="e.g. Viral Fever"
                                                            value={prescriptionData.diagnosis}
                                                            onChange={(e) => setPrescriptionData({ ...prescriptionData, diagnosis: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="medications">Medications</Label>
                                                        <Textarea
                                                            id="medications"
                                                            placeholder="e.g. Paracetamol 500mg - 1 tablet twice daily"
                                                            value={prescriptionData.medications}
                                                            onChange={(e) => setPrescriptionData({ ...prescriptionData, medications: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="instructions">Instructions</Label>
                                                        <Textarea
                                                            id="instructions"
                                                            placeholder="e.g. Drink plenty of water, rest for 3 days"
                                                            value={prescriptionData.instructions}
                                                            onChange={(e) => setPrescriptionData({ ...prescriptionData, instructions: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                                    <Button onClick={handlePrescriptionSubmit} disabled={submitting}>
                                                        {submitting ? (
                                                            <>
                                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                Sending...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Pill className="mr-2 h-4 w-4" />
                                                                Issue Prescription
                                                            </>
                                                        )}
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default DoctorPrescriptions;
