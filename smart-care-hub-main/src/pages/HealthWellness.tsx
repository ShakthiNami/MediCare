import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Activity,
    Pill,
    Utensils,
    Plus,
    LineChart,
    CheckCircle,
    Clock,
    Loader2
} from "lucide-react";
import {
    LineChart as RechartsLineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { collection, addDoc, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { format } from "date-fns";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const HealthWellness = () => {
    const [activeTab, setActiveTab] = useState("vitals");
    const [userName, setUserName] = useState("Patient");

    // --- VITALS STATE ---
    const [vitalsData, setVitalsData] = useState<any[]>([]);
    const [newVital, setNewVital] = useState({ systolic: "", diastolic: "", sugar: "", weight: "" });
    const [loadingVitals, setLoadingVitals] = useState(false);

    // --- MEDICATIONS STATE ---
    const [medications, setMedications] = useState<any[]>([]);
    const [medHistory, setMedHistory] = useState<Set<string>>(new Set()); // IDs of meds taken today
    const [loadingMeds, setLoadingMeds] = useState(true);

    // --- DIET STATE ---
    const [dietEntry, setDietEntry] = useState({ type: "Breakfast", description: "", calories: "" });
    const [dietLogs, setDietLogs] = useState<any[]>([]);
    const [loadingDiet, setLoadingDiet] = useState(false);

    useEffect(() => {
        const init = async () => {
            if (auth.currentUser) {
                // Fetch User Name (optional, for layout)
                // ... (omitted for brevity as layout handles it mostly, but let's be consistent if needed)

                await Promise.all([
                    fetchVitals(),
                    fetchMedications(),
                    fetchDietLogs()
                ]);
            }
        };
        init();
    }, [auth.currentUser]);

    // --- FETCH DATA ---

    const fetchVitals = async () => {
        if (!auth.currentUser) return;
        setLoadingVitals(true);
        try {
            // REMOVED orderBy to avoid "Missing Index" error
            const q = query(
                collection(db, "patient_vitals"),
                where("userId", "==", auth.currentUser.uid)
            );
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                dateLabel: doc.data().date ? format(new Date(doc.data().date), "EEE d") : "",
                date: doc.data().date // Explicitly keep date for sorting
            }));

            // Client-side Sort
            data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

            setVitalsData(data);
        } catch (e) {
            console.error("Error fetching vitals:", e);
        } finally {
            setLoadingVitals(false);
        }
    };

    const fetchMedications = async () => {
        if (!auth.currentUser) return;
        setLoadingMeds(true);
        try {
            // 1. Fetch Prescriptions
            const q = query(
                collection(db, "prescriptions"),
                where("patientId", "==", auth.currentUser.uid)
            );
            const snapshot = await getDocs(q);
            const meds = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMedications(meds);

            // 2. Fetch Today's History
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            /* 
               Simplified query to avoid index issues. 
               We fetch history for this user and filter for today in JS if needed,
               or just rely on the fact that we clear/manage history properly or acceptable read costs.
               For strict correctness with 'where date >=', it often works without index if no orderBy.
            */
            const historyQ = query(
                collection(db, "medication_history"),
                where("userId", "==", auth.currentUser.uid),
                where("date", ">=", startOfDay.toISOString())
            );
            const historySnap = await getDocs(historyQ);
            const takenIds = new Set(historySnap.docs.map(doc => doc.data().medicationId));
            setMedHistory(takenIds);

        } catch (e) {
            console.error("Fetch meds error", e);
        } finally {
            setLoadingMeds(false);
        }
    };

    const fetchDietLogs = async () => {
        if (!auth.currentUser) return;
        setLoadingDiet(true);
        try {
            // REMOVED orderBy to avoid "Missing Index" error
            const q = query(
                collection(db, "diet_logs"),
                where("userId", "==", auth.currentUser.uid)
            );

            const snapshot = await getDocs(q);
            let logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Client-side Filter for Today & Sort
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            logs = logs.filter((log: any) => {
                if (!log.date) return false;
                return new Date(log.date) >= startOfDay;
            });

            logs.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

            setDietLogs(logs);
        } catch (e) {
            console.error("Fetch diet error", e);
        } finally {
            setLoadingDiet(false);
        }
    };

    // --- ACTIONS ---

    const handleAddVital = async () => {
        if (!auth.currentUser) return;
        if (!newVital.systolic && !newVital.sugar && !newVital.weight) return toast.error("Enter at least one value");

        try {
            const entry = {
                userId: auth.currentUser.uid,
                date: new Date().toISOString(),
                systolic: newVital.systolic ? Number(newVital.systolic) : null,
                diastolic: newVital.diastolic ? Number(newVital.diastolic) : null,
                sugar: newVital.sugar ? Number(newVital.sugar) : null,
                weight: newVital.weight ? Number(newVital.weight) : null,
            };

            await addDoc(collection(db, "patient_vitals"), entry);

            toast.success("Vitals logged successfully!");
            setNewVital({ systolic: "", diastolic: "", sugar: "", weight: "" });
            await fetchVitals(); // Check and ensure re-fetch happens
        } catch (e) {
            console.error(e);
            toast.error("Failed to save vitals");
        }
    };

    const handleTakePill = async (medId: string, medName: string) => {
        if (!auth.currentUser) return;
        try {
            await addDoc(collection(db, "medication_history"), {
                userId: auth.currentUser.uid,
                medicationId: medId,
                medicationName: medName,
                date: new Date().toISOString(),
                taken: true
            });

            setMedHistory(prev => new Set(prev).add(medId));
            toast.success(`${medName} recorded as taken!`);
        } catch (e) {
            console.error(e);
            toast.error("Failed to record");
        }
    };

    const handleAddDiet = async () => {
        if (!auth.currentUser) return;
        if (!dietEntry.description) return toast.error("Describe your meal");

        try {
            const newLog = {
                userId: auth.currentUser.uid,
                type: dietEntry.type,
                description: dietEntry.description,
                calories: dietEntry.calories ? Number(dietEntry.calories) : null,
                time: format(new Date(), "hh:mm a"),
                date: new Date().toISOString()
            };

            await addDoc(collection(db, "diet_logs"), newLog);

            setDietEntry({ type: "Breakfast", description: "", calories: "" });
            // Re-fetch strictly after the await ensures we get the new data
            await fetchDietLogs();
            toast.success("Meal logged!");
        } catch (e) {
            console.error(e);
            toast.error("Failed to log meal");
        }
    };

    return (
        <DashboardLayout role="patient" userName={userName}>
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <Activity className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Wellness Tracker</h1>
                        <p className="text-muted-foreground">Track your comprehensive daily health metrics</p>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3 max-w-[500px]">
                        <TabsTrigger value="vitals">Vitals & Graphs</TabsTrigger>
                        <TabsTrigger value="medications">Pill Tracker</TabsTrigger>
                        <TabsTrigger value="diet">Diet & Nutrition</TabsTrigger>
                    </TabsList>

                    {/* --- VITALS CONTENT --- */}
                    <TabsContent value="vitals" className="space-y-6">
                        <div className="grid lg:grid-cols-3 gap-6">
                            {/* Input Form */}
                            <Card className="lg:col-span-1">
                                <CardHeader>
                                    <CardTitle>Log Vitals</CardTitle>
                                    <CardDescription>Record today's measurements</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Systolic (BP)</Label>
                                            <Input
                                                placeholder="120"
                                                value={newVital.systolic}
                                                onChange={e => setNewVital({ ...newVital, systolic: e.target.value })}
                                                type="number"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Diastolic (BP)</Label>
                                            <Input
                                                placeholder="80"
                                                value={newVital.diastolic}
                                                onChange={e => setNewVital({ ...newVital, diastolic: e.target.value })}
                                                type="number"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Blood Sugar (mg/dL)</Label>
                                        <Input
                                            placeholder="95"
                                            value={newVital.sugar}
                                            onChange={e => setNewVital({ ...newVital, sugar: e.target.value })}
                                            type="number"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Weight (kg)</Label>
                                        <Input
                                            placeholder="70"
                                            value={newVital.weight}
                                            onChange={e => setNewVital({ ...newVital, weight: e.target.value })}
                                            type="number"
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full" onClick={handleAddVital}>
                                        <Plus className="mr-2 h-4 w-4" /> Log Entry
                                    </Button>
                                </CardFooter>
                            </Card>

                            {/* Chart */}
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <LineChart className="h-5 w-5" />
                                        Trends over time
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="h-[300px]">
                                    {loadingVitals ? (
                                        <div className="flex justify-center items-center h-full">
                                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                        </div>
                                    ) : vitalsData.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-muted/20 rounded-lg">
                                            <Activity className="h-10 w-10 mb-2 opacity-50" />
                                            <p>No vitals recorded yet.</p>
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RechartsLineChart data={vitalsData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                                <XAxis dataKey="dateLabel" style={{ fontSize: '12px' }} />
                                                <YAxis style={{ fontSize: '12px' }} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                />
                                                <Legend />
                                                <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} name="BP Systolic" />
                                                <Line type="monotone" dataKey="diastolic" stroke="#f87171" strokeWidth={2} name="BP Diastolic" strokeDasharray="5 5" />
                                                <Line type="monotone" dataKey="sugar" stroke="#3b82f6" strokeWidth={2} name="Blood Sugar" />
                                                <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2} name="Weight" />
                                            </RechartsLineChart>
                                        </ResponsiveContainer>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* --- MEDICATIONS CONTENT --- */}
                    <TabsContent value="medications">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Pill className="h-5 w-5 text-primary" />
                                    Daily Pill Tracker
                                </CardTitle>
                                <CardDescription>Mark your medications as taken for today</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loadingMeds ? (
                                    <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                                ) : medications.length === 0 ? (
                                    <div className="text-center p-8 border-2 border-dashed rounded-xl">
                                        <Pill className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                                        <p className="text-muted-foreground">No active prescriptions found.</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4">
                                        {medications.map((med) => {
                                            const taken = medHistory.has(med.id);
                                            // Fallback for date if missing (though it shouldn't be for new records)
                                            const dateDisplay = med.date ? format(new Date(med.date), "MMM d, yyyy") : "Unknown Date";

                                            // Handle cases where doctor might not be populated or is raw ID
                                            const doctorDisplay = med.doctorName || "Doctor";

                                            return (
                                                <div key={med.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted/30 rounded-lg border hover:bg-muted/50 transition-colors gap-4">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-semibold text-md text-foreground">
                                                                {med.medications}
                                                            </h3>
                                                            <Badge variant="outline" className="text-xs font-normal">
                                                                {doctorDisplay}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            {med.instructions}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground/60">
                                                            Prescribed on {dateDisplay}
                                                        </p>
                                                    </div>
                                                    <Button
                                                        variant={taken ? "outline" : "default"}
                                                        className={taken ? "bg-green-100 text-green-700 hover:bg-green-200 border-green-200 shrink-0" : "shrink-0"}
                                                        onClick={() => !taken && handleTakePill(med.id, med.medications)}
                                                        disabled={taken}
                                                    >
                                                        {taken ? (
                                                            <>
                                                                <CheckCircle className="mr-2 h-4 w-4" /> Taken Today
                                                            </>
                                                        ) : (
                                                            "Mark as Taken"
                                                        )}
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* --- DIET CONTENT --- */}
                    <TabsContent value="diet" className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Log Meal */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Log Meal</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Meal Type</Label>
                                        <div className="flex gap-2">
                                            {["Breakfast", "Lunch", "Dinner", "Snack"].map(type => (
                                                <Badge
                                                    key={type}
                                                    variant={dietEntry.type === type ? "default" : "outline"}
                                                    className="cursor-pointer"
                                                    onClick={() => setDietEntry({ ...dietEntry, type })}
                                                >
                                                    {type}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>What did you eat?</Label>
                                        <Input
                                            placeholder="e.g., Grilled salmon with rice"
                                            value={dietEntry.description}
                                            onChange={e => setDietEntry({ ...dietEntry, description: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Est. Calories</Label>
                                        <Input
                                            type="number"
                                            placeholder="e.g., 500"
                                            value={dietEntry.calories}
                                            onChange={e => setDietEntry({ ...dietEntry, calories: e.target.value })}
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button onClick={handleAddDiet} className="w-full">
                                        <Utensils className="mr-2 h-4 w-4" /> Save to Log
                                    </Button>
                                </CardFooter>
                            </Card>

                            {/* Today's Log */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Today's Log</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {loadingDiet ? (
                                        <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin" /></div>
                                    ) : dietLogs.length === 0 ? (
                                        <p className="text-muted-foreground text-center py-8">Nothing logged yet today.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {dietLogs.map((log) => (
                                                <div key={log.id} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0">
                                                    <div className="p-2 bg-primary/10 rounded-full text-primary mt-1">
                                                        <Utensils className="h-3 w-3" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start">
                                                            <h4 className="font-medium text-foreground">{log.type}</h4>
                                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                                <Clock className="h-3 w-3" /> {log.time}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-foreground/80">{log.description}</p>
                                                        {log.calories && <p className="text-xs text-muted-foreground mt-0.5">{log.calories} kcal</p>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default HealthWellness;
