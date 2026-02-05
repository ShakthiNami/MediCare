import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, User, Pill, Stethoscope, Loader2, AlertCircle } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { format } from "date-fns";

interface Prescription {
    id: string;
    doctorName: string;
    date: string;
    diagnosis: string;
    medications: string;
    instructions: string;
    status: string;
}

const PatientPrescriptions = () => {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [patientName, setPatientName] = useState("Patient");

    useEffect(() => {
        const initData = async () => {
            try {
                if (!auth.currentUser) return;

                // 1. Fetch Patient Name for Layout
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) {
                    setPatientName(userDoc.data().name);
                }

                const userId = auth.currentUser.uid;

                // 2. Fetch Prescriptions
                const q = query(
                    collection(db, "prescriptions"),
                    where("patientId", "==", userId)
                );

                const querySnapshot = await getDocs(q);
                const fetchedPrescriptions: Prescription[] = [];

                querySnapshot.forEach((doc) => {
                    fetchedPrescriptions.push({ id: doc.id, ...doc.data() } as Prescription);
                });

                // Client-side sort by date (newest first)
                fetchedPrescriptions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                setPrescriptions(fetchedPrescriptions);
            } catch (err) {
                console.error("Error fetching prescriptions:", err);
            } finally {
                setLoading(false);
            }
        };

        initData();
    }, []);

    return (
        <DashboardLayout role="patient" userName={patientName}>
            <div className="space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">My Prescriptions</h1>
                    <p className="text-muted-foreground">
                        View medical prescriptions issued by your doctors
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : prescriptions.length === 0 ? (
                    <div className="text-center p-12 bg-card rounded-xl border border-dashed">
                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium text-foreground">No prescriptions yet</h3>
                        <p className="text-muted-foreground">
                            Prescriptions issued by doctors will appear here after your appointments.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {prescriptions.map((prescription) => (
                            <Card key={prescription.id} className="card-shadow bg-gradient-to-br from-card to-muted/20">
                                <CardHeader className="flex flex-row items-start justify-between pb-2">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl font-bold text-primary flex items-center gap-2">
                                            <Stethoscope className="h-5 w-5" />
                                            {prescription.doctorName}
                                        </CardTitle>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            {format(new Date(prescription.date), "PPP")}
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                        Active
                                    </Badge>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {prescription.diagnosis && (
                                        <div className="bg-background/50 p-3 rounded-lg border">
                                            <h4 className="font-semibold text-sm mb-1 text-foreground">Diagnosis</h4>
                                            <p className="text-muted-foreground">{prescription.diagnosis}</p>
                                        </div>
                                    )}

                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-foreground">
                                            <Pill className="h-4 w-4 text-primary" />
                                            Medications
                                        </h4>
                                        <div className="bg-background p-4 rounded-lg border whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed">
                                            {prescription.medications}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-sm mb-2 text-foreground">Instructions</h4>
                                        <p className="text-sm text-muted-foreground bg-yellow-50/50 p-3 rounded-lg border border-yellow-100 text-yellow-800">
                                            {prescription.instructions}
                                        </p>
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

export default PatientPrescriptions;
