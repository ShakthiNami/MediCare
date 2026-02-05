import { Layout } from "@/components/layout/Layout";
import { 
  Heart, 
  Target, 
  Eye, 
  Users, 
  Award, 
  Building2,
  Stethoscope,
  Baby,
  Brain,
  Bone,
  Activity,
  Pill,
  Shield,
  Clock
} from "lucide-react";

const departments = [
  { icon: Stethoscope, name: "General Medicine", description: "Comprehensive primary care" },
  { icon: Heart, name: "Cardiology", description: "Heart and vascular care" },
  { icon: Brain, name: "Neurology", description: "Brain and nervous system" },
  { icon: Bone, name: "Orthopedics", description: "Bone and joint specialists" },
  { icon: Baby, name: "Pediatrics", description: "Children's healthcare" },
  { icon: Activity, name: "Emergency", description: "24/7 critical care" },
];

const values = [
  { 
    icon: Heart, 
    title: "Compassion", 
    description: "We treat every patient with kindness, empathy, and respect." 
  },
  { 
    icon: Award, 
    title: "Excellence", 
    description: "We strive for the highest standards in medical care and patient outcomes." 
  },
  { 
    icon: Shield, 
    title: "Integrity", 
    description: "We maintain ethical practices and transparent communication." 
  },
  { 
    icon: Users, 
    title: "Teamwork", 
    description: "We collaborate across specialties for comprehensive patient care." 
  },
];

const About = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="hero-gradient py-20 md:py-28">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              About <span className="text-primary">MediCare</span> Hospital
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              For over 25 years, we've been committed to providing exceptional healthcare 
              services with cutting-edge technology and a compassionate, patient-first approach.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            <div className="group bg-card rounded-2xl p-8 border card-shadow transition-all duration-300 hover:card-shadow-hover">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-6 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <Target className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed">
                To deliver accessible, high-quality healthcare that improves the lives of 
                our patients and communities. We combine medical expertise with advanced 
                technology to provide personalized care that addresses the unique needs 
                of every individual.
              </p>
            </div>

            <div className="group bg-card rounded-2xl p-8 border card-shadow transition-all duration-300 hover:card-shadow-hover">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-6 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <Eye className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-4">Our Vision</h2>
              <p className="text-muted-foreground leading-relaxed">
                To be the leading healthcare provider recognized for clinical excellence, 
                innovative treatments, and exceptional patient experiences. We envision 
                a healthier world where quality healthcare is accessible to all.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Core Values
            </h2>
            <p className="text-muted-foreground text-lg">
              The principles that guide everything we do at MediCare Hospital.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={value.title}
                className="group bg-card rounded-xl p-6 border text-center card-shadow transition-all duration-300 hover:card-shadow-hover hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-4 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Departments
            </h2>
            <p className="text-muted-foreground text-lg">
              Specialized care across multiple medical disciplines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept, index) => (
              <div
                key={dept.name}
                className="group flex items-center gap-4 bg-card rounded-xl p-5 border card-shadow transition-all duration-300 hover:card-shadow-hover hover:border-primary/30 animate-fade-in"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <dept.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{dept.name}</h3>
                  <p className="text-sm text-muted-foreground">{dept.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 healthcare-gradient">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "25+", label: "Years of Excellence" },
              { value: "50K+", label: "Patients Served" },
              { value: "200+", label: "Expert Doctors" },
              { value: "30+", label: "Specializations" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-4xl md:text-5xl font-bold text-primary-foreground mb-2">
                  {stat.value}
                </p>
                <p className="text-primary-foreground/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-6">
              <Clock className="h-8 w-8" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Your Trusted Healthcare Partner
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              At MediCare, we believe that quality healthcare is a right, not a privilege. 
              Our dedicated team of professionals works tirelessly to ensure that every 
              patient receives the attention, care, and treatment they deserve. From 
              routine check-ups to complex procedures, we're with you every step of the way.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
