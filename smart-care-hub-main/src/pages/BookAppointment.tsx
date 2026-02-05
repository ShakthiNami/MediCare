import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addDoc, collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

interface Doctor {
    id: string;
    name: string;
    specialty: string;
}

const timeSlots = [
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "02:00 PM",
    "02:30 PM",
    "03:00 PM",
    "03:30 PM",
    "04:00 PM",
];

const BookAppointment = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [date, setDate] = useState<Date>();
    const [patientName, setPatientName] = useState(""); // Store patient name
    const [formData, setFormData] = useState({
        doctorId: "",
        time: "",
        symptoms: "",
        notes: "",
    });

    // Fetch doctors and current patient profile
    useEffect(() => {
        const initData = async () => {
            try {
                if (!auth.currentUser) return;

                // 1. Fetch Patient Name
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                if (userDoc.exists()) {
                    setPatientName(userDoc.data().name);
                }

                // 2. Fetch Doctors
                const q = query(collection(db, "users"), where("role", "==", "doctor"));
                const querySnapshot = await getDocs(q);
                const fetchedDoctors: Doctor[] = [];
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    fetchedDoctors.push({
                        id: data.uid,
                        name: data.name,
                        specialty: data.specialty || "General",
                    });
                });
                setDoctors(fetchedDoctors);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        initData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!auth.currentUser) {
            toast.error("You must be logged in to book an appointment");
            navigate("/login");
            return;
        }

        if (!date || !formData.doctorId || !formData.time) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setLoading(true);

            const selectedDoctor = doctors.find(d => d.id === formData.doctorId);

            const appointmentData = {
                ...formData,
                date: date.toISOString(),
                doctorName: selectedDoctor?.name,
                doctorSpecialty: selectedDoctor?.specialty,
                doctorId: selectedDoctor?.id,
                userId: auth.currentUser.uid,
                userEmail: auth.currentUser.email,
                userName: patientName || auth.currentUser.email, // Save Patient Name
                status: "pending",
                createdAt: new Date().toISOString(),
            };

            await addDoc(collection(db, "appointments"), appointmentData);

            toast.success("Appointment booked successfully!");
            navigate("/patient");
        } catch (error) {
            console.error("Error booking appointment:", error);
            toast.error("Failed to book appointment. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout role="patient" userName={patientName || "Patient"}>
            <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">Book Appointment</h1>
                    <p className="text-muted-foreground">
                        Schedule a visit with one of our specialists
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 rounded-xl border shadow-sm">
                    {/* Doctor Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="doctor">Select Doctor</Label>
                        <Select
                            value={formData.doctorId}
                            onValueChange={(value) => setFormData({ ...formData, doctorId: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Choose a doctor" />
                            </SelectTrigger>
                            <SelectContent>
                                {doctors.length === 0 ? (
                                    <SelectItem value="no-doctors" disabled>No doctors found</SelectItem>
                                ) : (
                                    doctors.map((doctor) => (
                                        <SelectItem key={doctor.id} value={doctor.id}>
                                            {doctor.name} - {doctor.specialty}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        {/* Date Picker */}
                        <div className="space-y-2 flex flex-col">
                            <Label>Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        disabled={(date) =>
                                            date < new Date() || date < new Date("1900-01-01")
                                        }
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* Time Slot */}
                        <div className="space-y-2">
                            <Label>Time</Label>
                            <Select
                                value={formData.time}
                                onValueChange={(value) => setFormData({ ...formData, time: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select time" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timeSlots.map((time) => (
                                        <SelectItem key={time} value={time}>
                                            {time}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Symptoms */}
                    <div className="space-y-2">
                        <Label htmlFor="symptoms">Symptoms</Label>
                        <Input
                            id="symptoms"
                            placeholder="e.g., Fever, Headache, Cough"
                            value={formData.symptoms}
                            onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                            required
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Additional Notes (Optional)</Label>
                        <Textarea
                            id="notes"
                            placeholder="Any specific concerns or medical history..."
                            className="min-h-[100px]"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        />
                    </div>

                    <div className="pt-4">
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Booking...
                                </>
                            ) : (
                                "Confirm Appointment"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default BookAppointment;
