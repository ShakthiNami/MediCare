import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Calendar, FileText, CheckCircle, Loader2 } from "lucide-react";
import { collection, query, where, getDocs, updateDoc, doc, addDoc, getDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { format } from "date-fns";
import { toast } from "sonner";

interface Bill {
    id: string;
    patientId: string;
    amount: number;
    description: string;
    date: string;
    dueDate: string;
    status: "pending" | "paid";
    invoiceNumber: string;
}

const PatientBilling = () => {
    const [bills, setBills] = useState<Bill[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
    const [userName, setUserName] = useState("Patient");

    // Payment Form State
    const [paymentDetails, setPaymentDetails] = useState({
        cardNumber: "",
        expiry: "",
        cvc: "",
        name: ""
    });

    useEffect(() => {
        const init = async () => {
            // 1. Fetch User Name
            if (auth.currentUser) {
                try {
                    const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                    if (userDoc.exists()) {
                        setUserName(userDoc.data().name);
                    }
                } catch (e) {
                    console.error("Error fetching user profile", e);
                }
            }

            // 2. Fetch Bills
            await fetchBills();
        };

        init();

    }, []);

    const fetchBills = async () => {
        try {
            const userId = auth.currentUser?.uid || "guest_user"; // Fallback only for dev/test

            const q = query(
                collection(db, "bills"),
                where("patientId", "==", userId)
            );

            const querySnapshot = await getDocs(q);
            const fetchedBills: Bill[] = [];
            querySnapshot.forEach((doc) => {
                fetchedBills.push({ id: doc.id, ...doc.data() } as Bill);
            });

            // Sort: Pending first, then by due date
            fetchedBills.sort((a, b) => {
                if (a.status === b.status) {
                    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                }
                return a.status === "pending" ? -1 : 1;
            });

            setBills(fetchedBills);
        } catch (err) {
            console.error("Error fetching bills:", err);
        } finally {
            setLoading(false);
        }
    };

    const createTestBill = async () => {
        try {
            setLoading(true);
            const userId = auth.currentUser?.uid || "guest_user";
            const newBill = {
                patientId: userId,
                amount: Math.floor(Math.random() * 5000) + 500, // Higher amount for INR context
                description: "General Consultation & Lab Tests",
                date: new Date().toISOString(),
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
                status: "pending",
                invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`
            };

            await addDoc(collection(db, "bills"), newBill);
            toast.success("Test bill generated!");
            fetchBills();
        } catch (e) {
            toast.error("Failed to generate test bill");
        }
    };

    const handlePayment = async () => {
        if (!selectedBill) return;

        // Basic validation
        if (!paymentDetails.cardNumber || !paymentDetails.cvc || !paymentDetails.name) {
            toast.error("Please fill in all payment details");
            return;
        }

        setProcessingId(selectedBill.id);

        try {
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Update Firebase
            const billRef = doc(db, "bills", selectedBill.id);
            await updateDoc(billRef, {
                status: "paid",
                paidAt: new Date().toISOString(),
                paymentMethod: "Credit Card ending in " + paymentDetails.cardNumber.slice(-4)
            });

            toast.success("Payment processed successfully!");
            setBills(prev => prev.map(bill =>
                bill.id === selectedBill.id ? { ...bill, status: "paid" } : bill
            ));

            // Close modal
            document.getElementById("close-payment-dialog")?.click();
        } catch (error) {
            console.error("Payment failed:", error);
            toast.error("Payment failed. Please try again.");
        } finally {
            setProcessingId(null);
            setSelectedBill(null);
            setPaymentDetails({ cardNumber: "", expiry: "", cvc: "", name: "" });
        }
    };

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
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground mb-2">Billing & Payments</h1>
                        <p className="text-muted-foreground">
                            Manage your invoices and payment history
                        </p>
                    </div>
                    {bills.length === 0 && !loading && (
                        <Button variant="outline" onClick={createTestBill}>
                            Generate Test Bill
                        </Button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : bills.length === 0 ? (
                    <div className="text-center p-12 bg-card rounded-xl border border-dashed">
                        {/* Indian Rupee Icon can be simulated with text or a custom icon, using generic dollar sign icon for visual context or just text */}
                        <div className="h-12 w-12 mx-auto text-muted-foreground mb-4 flex items-center justify-center text-4xl font-light">₹</div>
                        <h3 className="text-lg font-medium text-foreground">No bills found</h3>
                        <p className="text-muted-foreground">
                            You have no pending invoices or payment history.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {bills.map((bill) => (
                            <Card key={bill.id} className={`card-shadow overflow-hidden ${bill.status === "paid" ? "opacity-75" : ""}`}>
                                <div className={`h-1 w-full ${bill.status === "paid" ? "bg-green-500" : "bg-yellow-500"}`} />
                                <CardHeader className="flex flex-row items-start justify-between pb-2">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-xl font-bold text-foreground">
                                                {bill.invoiceNumber}
                                            </CardTitle>
                                            <Badge variant={bill.status === "paid" ? "secondary" : "default"} className={bill.status === "paid" ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"}>
                                                {bill.status.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{bill.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-2xl font-bold block text-foreground">{formatCurrency(bill.amount)}</span>
                                        <span className="text-xs text-muted-foreground">Due: {format(new Date(bill.dueDate), "MMM d, yyyy")}</span>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Issued: {format(new Date(bill.date), "MMM d, yyyy")}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4" />
                                            General Services
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="bg-muted/20 border-t p-4 flex justify-end">
                                    {bill.status === "paid" ? (
                                        <Button variant="ghost" disabled className="gap-2 text-green-600">
                                            <CheckCircle className="h-4 w-4" />
                                            Paid
                                        </Button>
                                    ) : (
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button onClick={() => setSelectedBill(bill)}>Pay Now</Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[425px]">
                                                <DialogHeader>
                                                    <DialogTitle>Complete Payment</DialogTitle>
                                                    <DialogDescription>
                                                        Enter your card details to pay invoice {bill.invoiceNumber}
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="grid gap-4 py-4">
                                                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                                                        <span className="font-medium">Total Amount</span>
                                                        <span className="font-bold text-lg">{formatCurrency(bill.amount)}</span>
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="name">Cardholder Name</Label>
                                                        <Input
                                                            id="name"
                                                            placeholder="John A. Doe"
                                                            value={paymentDetails.name}
                                                            onChange={(e) => setPaymentDetails({ ...paymentDetails, name: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="number">Card Number</Label>
                                                        <div className="relative">
                                                            <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                                            <Input
                                                                id="number"
                                                                className="pl-9"
                                                                placeholder="0000 0000 0000 0000"
                                                                value={paymentDetails.cardNumber}
                                                                onChange={(e) => setPaymentDetails({ ...paymentDetails, cardNumber: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="expiry">Expiry</Label>
                                                            <Input
                                                                id="expiry"
                                                                placeholder="MM/YY"
                                                                value={paymentDetails.expiry}
                                                                onChange={(e) => setPaymentDetails({ ...paymentDetails, expiry: e.target.value })}
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="cvc">CVC</Label>
                                                            <Input
                                                                id="cvc"
                                                                placeholder="123"
                                                                value={paymentDetails.cvc}
                                                                onChange={(e) => setPaymentDetails({ ...paymentDetails, cvc: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button
                                                        type="submit"
                                                        onClick={handlePayment}
                                                        disabled={processingId === bill.id}
                                                        className="w-full"
                                                    >
                                                        {processingId === bill.id ? (
                                                            <>
                                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                Processing...
                                                            </>
                                                        ) : (
                                                            `Pay ${formatCurrency(bill.amount)}`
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

export default PatientBilling;
