import { Layout } from "@/components/layout/Layout";
import { FeatureCard } from "@/components/cards/FeatureCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Calendar, 
  FileText, 
  TestTube, 
  Pill, 
  CreditCard, 
  Stethoscope,
  Video,
  Clock,
  Truck,
  Shield,
  HeartPulse,
  ArrowRight,
  CheckCircle
} from "lucide-react";

const mainServices = [
  {
    icon: Calendar,
    title: "Online Appointment Booking",
    description: "Schedule appointments with specialists 24/7. Choose your preferred doctor, date, and time slot with instant confirmation.",
    features: ["Real-time availability", "Multiple specialists", "SMS reminders", "Easy rescheduling"]
  },
  {
    icon: FileText,
    title: "Digital Medical Records",
    description: "Access your complete health history anytime. View lab results, prescriptions, imaging reports, and doctor notes securely.",
    features: ["Cloud-based storage", "Secure access", "Shareable reports", "Historical data"]
  },
  {
    icon: TestTube,
    title: "Lab Test Management",
    description: "Book lab tests online, track sample collection, and receive digital reports directly to your patient portal.",
    features: ["Home collection", "Quick results", "Digital reports", "Test packages"]
  },
  {
    icon: Pill,
    title: "Pharmacy Services",
    description: "Order prescribed medications with doorstep delivery. Set up auto-refills and never miss your medications.",
    features: ["Home delivery", "Auto-refills", "Drug interactions", "Discount programs"]
  },
  {
    icon: CreditCard,
    title: "Billing & Payments",
    description: "View itemized bills, make secure payments, and manage insurance claims all in one convenient place.",
    features: ["Multiple payment options", "Insurance integration", "Payment plans", "Digital receipts"]
  },
  {
    icon: Video,
    title: "Telemedicine Consultations",
    description: "Connect with doctors via video call for non-emergency consultations from the comfort of your home.",
    features: ["HD video calls", "Screen sharing", "Digital prescriptions", "Follow-up care"]
  },
];

const additionalServices = [
  { icon: HeartPulse, title: "Health Checkups", description: "Comprehensive preventive health packages" },
  { icon: Clock, title: "Emergency Care", description: "24/7 emergency and trauma services" },
  { icon: Truck, title: "Ambulance Services", description: "GPS-tracked emergency transport" },
  { icon: Shield, title: "Health Insurance", description: "Cashless treatment with major insurers" },
  { icon: Stethoscope, title: "Specialist Referrals", description: "Seamless referral to experts" },
];

const Services = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="hero-gradient py-20 md:py-28">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Our Healthcare <span className="text-primary">Services</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Comprehensive digital healthcare services designed to make your 
              medical journey seamless, accessible, and patient-centered.
            </p>
            <Link to="/register">
              <Button size="lg" className="gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Services */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Digital Health Solutions
            </h2>
            <p className="text-muted-foreground text-lg">
              Modern healthcare services at your fingertips.
            </p>
          </div>

          <div className="space-y-8">
            {mainServices.map((service, index) => (
              <div
                key={service.title}
                className={`group flex flex-col lg:flex-row gap-8 items-center bg-card rounded-2xl p-8 border card-shadow transition-all duration-300 hover:card-shadow-hover animate-fade-in ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-1">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <service.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-3">{service.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">{service.description}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {service.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="w-full lg:w-80 h-48 rounded-xl bg-gradient-to-br from-primary/10 via-healthcare-light-blue to-healthcare-light-green flex items-center justify-center">
                  <service.icon className="h-20 w-20 text-primary/30" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Additional Services
            </h2>
            <p className="text-muted-foreground text-lg">
              More ways we support your health journey.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {additionalServices.map((service, index) => (
              <div
                key={service.title}
                className="group bg-card rounded-xl p-6 border text-center card-shadow transition-all duration-300 hover:card-shadow-hover hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mx-auto mb-4 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <service.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 healthcare-gradient">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Create your free account today and experience the future of healthcare. 
            Book your first appointment in minutes.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                Have Questions?
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Services;
