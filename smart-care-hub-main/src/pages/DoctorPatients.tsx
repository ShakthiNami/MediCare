import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Phone, Mail, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useNavigate } from "react-router-dom";

const DoctorPatients = () => {
    const navigate = useNavigate();
    const [userName, setUserName] = useState("Doctor");
    const [patients, setPatients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchPatients = async () => {
            if (!auth.currentUser) return;
            try {
                // Fetch Doctor Name
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) setUserName(userDoc.data().name);

                // Fetch Appointments to find unique patients
                const q = query(
                    collection(db, "appointments"),
                    where("doctorId", "==", auth.currentUser.uid)
                );
                const snapshot = await getDocs(q);

                const uniquePatientIds = new Set();
                const patientsData: any[] = [];

                snapshot.forEach(doc => {
                    const data = doc.data();
                    if (!uniquePatientIds.has(data.userId)) {
                        uniquePatientIds.add(data.userId);
                        patientsData.push({
                            id: data.userId,
                            name: data.userName || "Unknown",
                            email: data.userEmail || "No Email",
                            lastVisit: data.date
                        });
                    }
                });

                setPatients(patientsData);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout role="doctor" userName={userName}>
            <div className="space-y-8 animate-fade-in">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">My Patients</h1>
                        <p className="text-muted-foreground">Access records of patients you have treated.</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search patients..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>
                ) : filteredPatients.length === 0 ? (
                    <div className="text-center p-12 border rounded-xl bg-muted/20">
                        <p>No patients found.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPatients.map(patient => (
                            <Card key={patient.id} className="hover:shadow-md transition-shadow">
                                <CardHeader className="flex flex-row items-center gap-4 pb-2">
                                    <Avatar className="h-12 w-12">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${patient.name}`} />
                                        <AvatarFallback>{patient.name[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-lg">{patient.name}</CardTitle>
                                        <p className="text-xs text-muted-foreground">ID: {patient.id.slice(0, 8)}...</p>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-foreground/80">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        {patient.email}
                                    </div>
                                    <div className="pt-2">
                                        <Button variant="outline" className="w-full" onClick={() => navigate("/doctor/reports")}>
                                            <FileText className="mr-2 h-4 w-4" /> View/Upload Reports
                                        </Button>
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

export default DoctorPatients;
