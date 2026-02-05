import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Eye, FlaskConical, Calendar, User, Loader2 } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { format } from "date-fns";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const PatientLabs = () => {
    const [userName, setUserName] = useState("Patient");
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState<any>(null);

    useEffect(() => {
        const fetchReports = async () => {
            if (!auth.currentUser) return;
            try {
                // Fetch User Name
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) setUserName(userDoc.data().name);

                // Fetch Lab Reports
                const q = query(
                    collection(db, "lab_reports"),
                    where("patientId", "==", auth.currentUser.uid)
                );
                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                // Sort by recent date
                data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

                setReports(data);
            } catch (error) {
                console.error("Error fetching reports", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    const handleDownload = (report: any) => {
        // In a real app, this would use a real URL from Firebase Storage
        // For now, we simulate a text download of the report details
        const element = document.createElement("a");
        const fileContent = `Report: ${report.title}\nDoctor: ${report.doctorName}\nDate: ${report.date}\nType: ${report.type}`;
        const file = new Blob([fileContent], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${report.fileName || 'report'}.txt`;
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();
    };

    return (
        <DashboardLayout role="patient" userName={userName}>
            <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-xl">
                        <FlaskConical className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Lab Reports</h1>
                        <p className="text-muted-foreground">View and download your medical test results.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
                ) : reports.length === 0 ? (
                    <div className="text-center p-12 border bg-muted/20 rounded-xl">
                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">No reports found</h3>
                        <p className="text-muted-foreground">When your doctor uploads a report, it will appear here.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {reports.map((report) => (
                            <Card key={report.id} className="hover:shadow-md transition-all">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                            <FileText className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg hover:text-primary cursor-pointer" onClick={() => setSelectedReport(report)}>
                                                {report.title}
                                            </h3>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                                                <span className="flex items-center gap-1">
                                                    <User className="h-3 w-3" /> Dr. {report.doctorName}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" /> {format(new Date(report.date), "MMM d, yyyy")}
                                                </span>
                                                <span className="bg-secondary px-2 py-0.5 rounded text-xs text-secondary-foreground font-medium">
                                                    {report.type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => setSelectedReport(report)}>
                                            <Eye className="mr-2 h-4 w-4" /> View
                                        </Button>
                                        <Button size="sm" className="flex-1 sm:flex-none" onClick={() => handleDownload(report)}>
                                            <Download className="mr-2 h-4 w-4" /> Download
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Report Details Modal */}
                <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{selectedReport?.title}</DialogTitle>
                            <DialogDescription>
                                Uploaded on {selectedReport && format(new Date(selectedReport.date), "PPP")}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="bg-muted p-4 rounded-lg flex items-center gap-3">
                                <FileText className="h-8 w-8 text-primary" />
                                <div>
                                    <p className="font-medium">{selectedReport?.fileName}</p>
                                    <p className="text-xs text-muted-foreground uppercase">{selectedReport?.type}</p>
                                </div>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between border-b pb-2">
                                    <span className="text-muted-foreground">Prescribed By</span>
                                    <span className="font-medium">Dr. {selectedReport?.doctorName}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className="font-medium text-green-600 capitalize">{selectedReport?.status}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="text-muted-foreground">Report ID</span>
                                    <span className="font-mono text-xs">{selectedReport?.id}</span>
                                </div>
                            </div>

                            <Button className="w-full" onClick={() => selectedReport && handleDownload(selectedReport)}>
                                <Download className="mr-2 h-4 w-4" /> Download File
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
};

export default PatientLabs;
