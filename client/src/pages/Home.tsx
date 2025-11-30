import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, ShieldCheck, Users, FileText } from "lucide-react";
import heroImage from "@assets/generated_images/modern_medical_professionals_collaborating_in_a_bright_office.png";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary">
                <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
                Now matching in all 50 states
              </div>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight text-foreground">
                The Trusted Platform for <span className="text-primary">Collaborative Practice</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                Seamlessly match Physicians and Nurse Practitioners based on specialty, location, and compliance needs. We handle the paperwork so you can focus on care.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/profile">
                  <Button size="lg" className="h-14 px-8 text-lg shadow-lg hover:shadow-xl transition-all">
                    Create Your Profile
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/matches">
                  <Button variant="outline" size="lg" className="h-14 px-8 text-lg">
                    Browse Matches
                  </Button>
                </Link>
              </div>
              <div className="pt-8 flex items-center gap-6 text-sm text-muted-foreground font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-secondary" />
                  <span>Verified Credentials</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-secondary" />
                  <span>Compliant Agreements</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary to-secondary opacity-20 blur-3xl rounded-full"></div>
              <img 
                src={heroImage} 
                alt="Medical professionals collaborating" 
                className="relative rounded-2xl shadow-2xl border border-white/20 aspect-[4/3] object-cover"
              />
              {/* Floating Card */}
              <div className="absolute -bottom-10 -left-10 bg-white p-6 rounded-xl shadow-xl border border-border max-w-xs hidden md:block animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-green-100 p-2 rounded-full text-green-600">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">100% Compliant</p>
                    <p className="text-xs text-muted-foreground">State law verification</p>
                  </div>
                </div>
                <div className="h-2 bg-secondary/10 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-secondary animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to collaborate safely</h2>
            <p className="text-lg text-muted-foreground">Our platform streamlines the entire process from matching to signing the collaboration agreement.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Smart Matching",
                desc: "Our algorithm pairs you based on specialty, EMR compatibility, and practice style preferences."
              },
              {
                icon: ShieldCheck,
                title: "Compliance Engine",
                desc: "Automatic checks against state-specific supervision requirements and prescribing authority rules."
              },
              {
                icon: FileText,
                title: "Instant Agreements",
                desc: "Generate standardized collaboration agreements customized to your specific match details instantly."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-background border border-border hover:border-primary/20 hover:shadow-lg transition-all group">
                <div className="bg-primary/5 text-primary p-3 rounded-xl w-fit mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
