import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { FeatureCard } from "@/components/cards/FeatureCard";
import { 
  Users, 
  Stethoscope, 
  UserCog, 
  ShieldCheck,
  Calendar,
  FileText,
  Pill,
  HeartPulse,
  Clock,
  Award,
  Building2,
  ArrowRight
} from "lucide-react";
import hospitalHero from "@/assets/hospital-hero.jpg";

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={hospitalHero}
            alt="Modern Hospital Building"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40" />
        </div>
        
        <div className="container relative py-24 md:py-32 lg:py-40">
          <div className="max-w-2xl text-background animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-4 py-1.5 text-sm font-medium text-primary-foreground backdrop-blur mb-6">
              <HeartPulse className="h-4 w-4" />
              Trusted by 50,000+ Patients
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Smart Healthcare,{" "}
              <span className="text-primary">Simplified</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
              Experience seamless digital healthcare services. Book appointments, 
              access medical records, and connect with top doctors — all in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/login">
                <Button size="lg" className="gap-2">
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline" className="bg-background/10 border-background/30 text-background hover:bg-background hover:text-foreground">
                  Create Account
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="ghost" className="text-background hover:bg-background/10">
                  Book Appointment
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Overview Cards */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { icon: Users, label: "Patients", value: "50K+", color: "bg-healthcare-light-blue" },
              { icon: Stethoscope, label: "Doctors", value: "200+", color: "bg-healthcare-light-green" },
              { icon: UserCog, label: "Staff", value: "500+", color: "bg-healthcare-light-teal" },
              { icon: ShieldCheck, label: "24/7 Support", value: "Always", color: "bg-secondary" },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`${item.color} rounded-xl p-6 text-center card-shadow animate-fade-in`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <item.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                <p className="text-2xl md:text-3xl font-bold text-foreground">{item.value}</p>
                <p className="text-sm text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need for Better Health
            </h2>
            <p className="text-muted-foreground text-lg">
              Our comprehensive digital platform makes healthcare accessible, 
              efficient, and patient-centered.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={Calendar}
              title="Online Appointments"
              description="Book appointments with your preferred doctors anytime, anywhere. Choose your time slot and get instant confirmation."
            />
            <FeatureCard
              icon={FileText}
              title="Digital Medical Records"
              description="Access your complete medical history, lab results, and prescriptions securely from any device."
            />
            <FeatureCard
              icon={Pill}
              title="Pharmacy Services"
              description="Order medications online with doorstep delivery. Never miss a refill with automatic reminders."
            />
            <FeatureCard
              icon={Clock}
              title="24/7 Emergency Care"
              description="Round-the-clock emergency services with dedicated trauma care and ambulance support."
            />
            <FeatureCard
              icon={Award}
              title="Expert Specialists"
              description="Connect with board-certified specialists across 30+ medical departments and specializations."
            />
            <FeatureCard
              icon={Building2}
              title="Modern Facilities"
              description="State-of-the-art diagnostic equipment and comfortable, hygienic hospital environment."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 healthcare-gradient">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Experience Better Healthcare?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of patients who trust MediCare for their health needs. 
            Register today and take control of your health journey.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
