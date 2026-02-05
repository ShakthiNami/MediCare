import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Bot,
    Brain,
    FileSearch,
    Upload,
    Sparkles,
    ArrowRight,
    Activity,
    AlertTriangle,
    CheckCircle2,
    Stethoscope
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const HealthAI = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<"symptom" | "lab">("symptom");

    // Symptom Checker State
    const [symptoms, setSymptoms] = useState("");
    const [isAnalyzingSymptoms, setIsAnalyzingSymptoms] = useState(false);
    const [symptomResult, setSymptomResult] = useState<{ specialist: string, reason: string, urgency: string } | null>(null);

    // Lab Report State
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzingLab, setIsAnalyzingLab] = useState(false);
    const [labResult, setLabResult] = useState<string | null>(null);

    // --- Logic for Symptom Checker (Simulated AI) ---
    const handleSymptomCheck = async () => {
        if (!symptoms.trim()) return toast.error("Please describe your symptoms");

        setIsAnalyzingSymptoms(true);
        setSymptomResult(null);

        // Simulate network delay
        await new Promise(r => setTimeout(r, 1500));

        const text = symptoms.toLowerCase();
        let result = { specialist: "General Physician", reason: "Based on your general symptoms, a GP is the best starting point.", urgency: "Normal" };

        if (text.includes("heart") || text.includes("chest") || text.includes("breath")) {
            result = { specialist: "Cardiologist", reason: "Chest or heart-related issues require specialized cardiac care.", urgency: "High - Seek immediate attention if severe" };
        } else if (text.includes("skin") || text.includes("rash") || text.includes("itch")) {
            result = { specialist: "Dermatologist", reason: "Skin conditions are best treated by a dermatologist.", urgency: "Normal" };
        } else if (text.includes("tooth") || text.includes("teeth") || text.includes("gum")) {
            result = { specialist: "Dentist", reason: "Oral health issues requires a dental specialist.", urgency: "Normal" };
        } else if (text.includes("eye") || text.includes("vision") || text.includes("blur")) {
            result = { specialist: "Ophthalmologist", reason: "Vision changes should be checked by an eye specialist.", urgency: "Medium" };
        } else if (text.includes("bone") || text.includes("joint") || text.includes("knee")) {
            result = { specialist: "Orthopedic", reason: "Joint or bone pain is handled by orthopedics.", urgency: "Medium" };
        }

        setSymptomResult(result);
        setIsAnalyzingSymptoms(false);
    };

    // --- Logic for Lab Translator (Simulated AI) ---
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleLabAnalysis = async () => {
        if (!file) return toast.error("Please upload a file first");

        setIsAnalyzingLab(true);
        setLabResult(null);

        // Simulate processing
        await new Promise(r => setTimeout(r, 2000));

        // Mock Analysis
        setLabResult(`
            **Analysis Summary for ${file.name}**:
            
            1. **Vitamin D Levels**: Slightly low. 
               - *Suggestion*: Consider morning sunlight exposure or supplements.
               
            2. **Hemoglobin**: Normal range.
               - *Insight*: Your iron levels appear healthy.
               
            3. **Cholesterol**: Borderline high.
               - *Suggestion*: Reduce saturated fats and increase cardio exercise.
               
            **Overall Health Score**: 85/100 (Good)
        `);
        setIsAnalyzingLab(false);
        toast.success("Analysis Complete!");
    };

    return (
        <DashboardLayout role="patient" userName="Patient">
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">AI Health Assistant</h1>
                        <p className="text-muted-foreground">Smart tools to help you understand your health better</p>
                    </div>
                </div>

                {/* Navigation Tabs (Custom) */}
                <div className="flex gap-4 border-b">
                    <button
                        onClick={() => setActiveTab("symptom")}
                        className={`pb-4 px-2 font-medium text-sm transition-colors border-b-2 ${activeTab === "symptom"
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        AI Symptom Checker
                    </button>
                    <button
                        onClick={() => setActiveTab("lab")}
                        className={`pb-4 px-2 font-medium text-sm transition-colors border-b-2 ${activeTab === "lab"
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        Lab Report Translator
                    </button>
                </div>

                {/* Content Area */}
                <div className="min-h-[400px]">

                    {/* --- SYMPTOM CHECKER --- */}
                    {activeTab === "symptom" && (
                        <div className="space-y-6">
                            <Card className="bg-gradient-to-br from-card to-primary/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bot className="h-5 w-5 text-primary" />
                                        Describe how you feel
                                    </CardTitle>
                                    <CardDescription>
                                        Our AI will analyze your symptoms and suggest the right specialist.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Textarea
                                        placeholder="E.g., I have a throbbing headache and sensitivity to light..."
                                        className="h-32 text-base resize-none"
                                        value={symptoms}
                                        onChange={(e) => setSymptoms(e.target.value)}
                                    />
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        onClick={handleSymptomCheck}
                                        disabled={isAnalyzingSymptoms || !symptoms}
                                        className="w-full sm:w-auto"
                                    >
                                        {isAnalyzingSymptoms ? (
                                            <>Analyzing <Brain className="ml-2 h-4 w-4 animate-bounce" /></>
                                        ) : (
                                            <>Check Symptoms <ArrowRight className="ml-2 h-4 w-4" /></>
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>

                            {symptomResult && (
                                <Card className="border-primary/20 bg-primary/5 animate-in fade-in slide-in-from-bottom-4">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Recommendation</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-start gap-4">
                                            <div className="p-3 bg-white rounded-full shadow-sm">
                                                <Stethoscope className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-xl text-primary">
                                                    You should see a {symptomResult.specialist}
                                                </h3>
                                                <p className="text-muted-foreground mt-1">
                                                    {symptomResult.reason}
                                                </p>
                                                <div className="flex gap-2 mt-3">
                                                    <Badge variant="outline" className="bg-white">
                                                        Urgency: {symptomResult.urgency}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="bg-primary/10 flex justify-end p-4">
                                        <Button onClick={() => navigate("/patient/book")}>
                                            Book {symptomResult.specialist} Now
                                        </Button>
                                    </CardFooter>
                                </Card>
                            )}
                        </div>
                    )}

                    {/* --- LAB TRANSLATOR --- */}
                    {activeTab === "lab" && (
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileSearch className="h-5 w-5 text-primary" />
                                        Upload Lab Report
                                    </CardTitle>
                                    <CardDescription>
                                        Upload your medical PDF, and our AI will translate it into plain English.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="border-2 border-dashed rounded-xl p-10 text-center hover:bg-muted/50 transition-colors">
                                        <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                                        <p className="text-sm text-foreground font-medium mb-2">
                                            {file ? file.name : "Drag & drop or Click to upload PDF"}
                                        </p>
                                        <Input
                                            type="file"
                                            accept=".pdf,.png,.jpg"
                                            className="hidden"
                                            id="file-upload"
                                            onChange={handleFileUpload}
                                        />
                                        <Button variant="secondary" onClick={() => document.getElementById('file-upload')?.click()}>
                                            {file ? "Change File" : "Choose File"}
                                        </Button>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        onClick={handleLabAnalysis}
                                        disabled={isAnalyzingLab || !file}
                                        className="w-full"
                                    >
                                        {isAnalyzingLab ? "Analyzing Report..." : "Analyze Report"}
                                    </Button>
                                </CardFooter>
                            </Card>

                            {labResult && (
                                <Card className="bg-green-50/50 border-green-100 animate-in fade-in slide-in-from-bottom-4">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-green-800">
                                            <CheckCircle2 className="h-5 w-5" />
                                            Analysis Complete
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-line">
                                            {labResult}
                                        </div>
                                    </CardContent>
                                    <CardFooter className="bg-white/50 border-t border-green-100 p-4">
                                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                                            <AlertTriangle className="h-3 w-3" />
                                            Disclaimer: This is an AI-generated summary. Always consult your doctor for medical advice.
                                        </p>
                                    </CardFooter>
                                </Card>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </DashboardLayout>
    );
};

export default HealthAI;
