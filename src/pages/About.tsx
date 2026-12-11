import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Leaf,
  Target,
  Award,
  Mail, 
  Phone,
  MapPin,
  Send,
  Droplets,
  Thermometer,
  BarChart3,
  Sprout,
} from "lucide-react";

const platformFeatures = [
  {
    id: "smart-irrigation",
    icon: Droplets,
    title: "Smart Irrigation",
    description: "Use soil moisture readings to make better watering decisions and reduce water waste.",
  },
  {
    id: "sensor-monitoring",
    icon: Thermometer,
    title: "Live Sensor Monitoring",
    description: "Keep track of temperature, humidity, and soil conditions from your farm dashboard.",
  },
  {
    id: "crop-health",
    icon: Sprout,
    title: "Crop Health Insights",
    description: "Review crop health information and get useful guidance to support your growing season.",
  },
  {
    id: "farm-analytics",
    icon: BarChart3,
    title: "Farm Analytics",
    description: "Bring farm data together to understand trends and make informed decisions.",
  },
];

export default function About() {
  return (
    <div className="public-about-page min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 lg:pt-28">
        {/* Hero */}
        <section className="about-hero-section py-16 lg:py-24 bg-gradient-to-br from-primary/10 via-background to-muted">
          <div className="container mx-auto px-4">
            <div className="about-hero-grid">
              <div className="about-hero-copy">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <Leaf className="w-4 h-4" />
                  About AgriIoT
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
                  Agriculture, informed by <span className="text-primary">the field.</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  We're on a mission to empower farmers worldwide with IoT solutions, making sustainable and efficient farming accessible to everyone.
                </p>
              </div>
              <div className="about-hero-visual" aria-hidden="true">
                <div className="about-hero-orbit about-hero-orbit-outer" />
                <div className="about-hero-orbit about-hero-orbit-inner" />
                <div className="about-hero-leaf"><Sprout size={82} strokeWidth={1} /></div>
                <span>GROW WITH BETTER INSIGHT</span>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <div className="bg-card rounded-2xl p-8 shadow-lg border border-border">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To bridge the gap between traditional farming practices and modern technology,
                  providing farmers with real-time insights and automation tools that increase
                  productivity while reducing resource waste and environmental impact.
                </p>
              </div>

              <div className="bg-card rounded-2xl p-8 shadow-lg border border-border">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <Award className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-4">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  A world where every farm, regardless of size, has access to intelligent
                  agricultural technology that ensures food security, promotes sustainability,
                  and empowers farming communities to thrive in the digital age.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Platform features */}
        <section className="py-16 lg:py-24 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Leaf className="w-4 h-4" />
                The AgriIoT Platform
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
                Tools for Smarter Farming
              </h2>
              <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
                Practical technology to help you monitor farm conditions, use resources wisely, and care for your crops.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 lg:gap-8 max-w-5xl mx-auto">
              <aside className="bg-card rounded-2xl p-4 shadow-md border border-border h-fit lg:sticky lg:top-28">
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Platform Features
                </p>
                <nav aria-label="AgriIoT platform features" className="space-y-1">
                  {platformFeatures.map((feature) => (
                    <a
                      key={feature.id}
                      href={`#${feature.id}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <feature.icon className="w-5 h-5 shrink-0" />
                      <span>{feature.title}</span>
                    </a>
                  ))}
                </nav>
              </aside>

              <div className="space-y-4">
                {platformFeatures.map((feature) => (
                  <article
                    key={feature.id}
                    id={feature.id}
                    className="scroll-mt-28 bg-card rounded-2xl p-6 lg:p-8 shadow-md border border-border"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Contact Info */}
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
                  Get in Touch
                </h2>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Have questions about AgriIoT? Want to learn how we can help transform your farm?
                  We'd love to hear from you.
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Mail className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Email</h4>
                      <p className="text-muted-foreground">support@agriiot.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Phone</h4>
                      <p className="text-muted-foreground">+91 80 1234 5678</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Address</h4>
                      <p className="text-muted-foreground">
                        AgriIoT Hub, Bengaluru Tech Park<br />
                        Koramangala, Bengaluru<br />
                        Karnataka, India 560034
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-card rounded-2xl p-8 shadow-lg border border-border">
                <h3 className="text-xl font-semibold text-foreground mb-6">Send us a Message</h3>
                <form className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" placeholder="John" className="h-12" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" placeholder="Doe" className="h-12" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="john@example.com" className="h-12" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" className="h-12" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us about your farm and how we can help..."
                      className="min-h-[120px] resize-none"
                    />
                  </div>

                  <Button variant="farmer" className="w-full">
                    <Send className="w-5 h-5 mr-2" />
                    Send Message
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
