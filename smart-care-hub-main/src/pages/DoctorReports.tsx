import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, CheckCircle, Loader2, X } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const DoctorReports = () => {
    const [userName, setUserName] = useState("Doctor");
    const [patients, setPatients] = useState<any[]>([]);
    const [selectedPatientId, setSelectedPatientId] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [reportTitle, setReportTitle] = useState("");
    const [reportType, setReportType] = useState("Lab Report");
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const fetchPatients = async () => {
            if (!auth.currentUser) return;
            const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
            if (userDoc.exists()) setUserName(userDoc.data().name);

            // Fetch Patients similar to previous page
            const q = query(collection(db, "appointments"), where("doctorId", "==", auth.currentUser.uid));
            const snapshot = await getDocs(q);
            const unique = new Set();
            const list: any[] = [];
            snapshot.forEach(d => {
                const data = d.data();
                if (!unique.has(data.userId)) {
                    unique.add(data.userId);
                    list.push({ id: data.userId, name: data.userName || data.userEmail });
                }
            });
            setPatients(list);
        };
        fetchPatients();
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!selectedPatientId || !file || !reportTitle) {
            return toast.error("Please fill all fields and select a file");
        }

        setUploading(true);
        try {
            // Mock Upload - In real app, upload to Storage first, then save URL
            // Here we just save metadata to 'lab_reports' collection (PatientDashboard sees this logic optionally)

            await addDoc(collection(db, "lab_reports"), {
                patientId: selectedPatientId,
                doctorId: auth.currentUser?.uid,
                doctorName: userName,
                title: reportTitle,
                type: reportType,
                fileName: file.name,
                date: new Date().toISOString(),
                status: "available"
            });

            toast.success("Report uploaded successfully!");
            setFile(null);
            setReportTitle("");
            setSelectedPatientId("");
        } catch (e) {
            toast.error("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    return (
        <DashboardLayout role="doctor" userName={userName}>
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Upload Reports</h1>
                    <p className="text-muted-foreground">Share lab results and documents with your patients.</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>New Upload</CardTitle>
                        <CardDescription>Select a patient and attach the report file.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Select Patient</Label>
                            <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Search or select patient..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {patients.map(p => (
                                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Report Title</Label>
                                <Input placeholder="e.g. Blood Test Results" value={reportTitle} onChange={e => setReportTitle(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <Select value={reportType} onValueChange={setReportType}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Lab Report">Lab Report</SelectItem>
                                        <SelectItem value="X-Ray">X-Ray / Scan</SelectItem>
                                        <SelectItem value="Prescription">Prescription PDF</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>File Attachment</Label>
                            <div className="border-2 border-dashed rounded-xl p-8 text-center hover:bg-muted/50 transition-colors">
                                {file ? (
                                    <div className="flex items-center justify-center gap-2 text-primary">
                                        <FileText className="h-6 w-6" />
                                        <span className="font-medium">{file.name}</span>
                                        <Button variant="ghost" size="sm" onClick={() => setFile(null)}><X className="h-4 w-4" /></Button>
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
                                        <p className="text-sm text-foreground mb-2">Drag and drop or click to upload</p>
                                        <Input type="file" className="hidden" id="report-upload" onChange={handleFileChange} />
                                        <Button variant="outline" size="sm" onClick={() => document.getElementById('report-upload')?.click()}>Browse Files</Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="justify-end">
                        <Button onClick={handleUpload} disabled={uploading}>
                            {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                            Upload Report
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default DoctorReports;
