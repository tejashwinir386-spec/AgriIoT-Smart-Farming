import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Link } from "react-router-dom";
import "./Homepage.css";
import {
  Thermometer,
  Droplets,
  Cloud,
  Leaf,
  Wifi,
  BarChart3,
  Shield,
  Zap,
  ArrowRight,
  Play,
} from "lucide-react";
import heroImage from "@/assets/hero-farm.jpg";

const features = [
  {
    icon: Thermometer,
    title: "Temperature Monitoring",
    description: "Real-time temperature tracking across your entire farm with precision sensors.",
    category: "Monitoring",
    href: "/dashboard",
  },
  {
    icon: Droplets,
    title: "Smart Irrigation",
    description: "Automated watering based on soil moisture levels and weather predictions.",
    category: "Automation",
    href: "/irrigation",
  },
  {
    icon: Cloud,
    title: "Weather Forecasting",
    description: "Accurate local weather data to plan your farming activities effectively.",
    category: "Monitoring",
    href: "/weather",
  },
  {
    icon: Leaf,
    title: "Crop Health AI",
    description: "AI-powered disease detection and treatment recommendations for healthier crops.",
    category: "Insights",
    href: "/crop-health",
  },
  {
    icon: Wifi,
    title: "Real-time Data",
    description: "Instant sensor data streaming to your dashboard from anywhere in the world.",
    category: "Monitoring",
    href: "/dashboard",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Comprehensive reports and insights to optimize your farming operations.",
    category: "Insights",
    href: "/reports",
  },
];

const featureFilters = ["All", "Monitoring", "Automation", "Insights"] as const;

const stats = [
  { value: "500+", label: "Farms Connected" },
  { value: "99.9%", label: "Uptime" },
  { value: "30%", label: "Water Saved" },
  { value: "24/7", label: "Monitoring" },
];

export default function Index() {
  const [activeFilter, setActiveFilter] = useState<(typeof featureFilters)[number]>("All");
  const filteredFeatures = features.filter(
    (feature) => activeFilter === "All" || feature.category === activeFilter
  );

  return (
    <div className="homepage-page min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="marketing-hero relative flex items-center pt-20">
        <div className="container mx-auto px-4 relative z-10">
          <div className="marketing-hero-grid">
            <div className="marketing-hero-copy animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
              <Leaf className="w-4 h-4" />
              Smart Farming Revolution
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight">
              Transform Your Farm with{" "}
              <span className="hero-accent">IoT Technology</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Monitor soil conditions, automate irrigation, track weather patterns, and maximize crop yields with our comprehensive agricultural IoT platform.
            </p>

            <div className="marketing-hero-actions flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/dashboard">
                <Button variant="hero" size="xl" className="w-full sm:w-auto gap-2">
                  View Dashboard
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" size="xl" className="w-full sm:w-auto gap-2">
                  <Play className="w-5 h-5" />
                  Learn More
                </Button>
              </Link>
            </div>
            </div>

            <div className="marketing-hero-visual">
              <img src={heroImage} alt="Smart farming with IoT" />
              <div className="marketing-hero-visual-shade" />
              <div className="marketing-visual-orbit" aria-hidden="true">
                <Leaf size={52} strokeWidth={1.1} />
              </div>
              <div className="marketing-visual-caption">
                <span>FIELD INTELLIGENCE</span>
                <strong>Technology in rhythm with the land.</strong>
              </div>
              <div className="marketing-visual-tag">
                <span className="workspace-live-dot" />
                Connected farming
              </div>
            </div>
          </div>

          <div className="marketing-hero-stats">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-2xl sm:text-3xl font-bold hero-accent">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#features"
          aria-label="Scroll to AgriIoT features"
          className="marketing-scroll-indicator absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-8 h-12 border-2 border-primary/40 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-primary/50 rounded-full animate-pulse" />
          </div>
        </a>
      </section>

      {/* Features Section */}
      <section id="features" className="homepage-section py-20 lg:py-32 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Powerful Features for <span className="text-primary">Modern Farmers</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to monitor, automate, and optimize your agricultural operations.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Filter features">
            {featureFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`homepage-filter ${activeFilter === filter ? "homepage-filter-active" : ""}`}
              >
                {filter === "All" ? "All features" : filter}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {filteredFeatures.map((feature, index) => (
              <Link
                key={feature.title}
                to={feature.href}
                className="homepage-feature-card group bg-card rounded-2xl p-8 shadow-md border border-border"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                <span className="homepage-feature-action">
                  Explore feature <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 lg:py-32 bg-earth">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-8">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground">
                Why Choose AgriIoT?
              </h2>
              <div className="space-y-6">
                {[
                  {
                    icon: Shield,
                    title: "Reliable & Secure",
                    desc: "Enterprise-grade security with 99.9% uptime guarantee.",
                    href: "/dashboard",
                  },
                  {
                    icon: Zap,
                    title: "Easy to Use",
                    desc: "Farmer-friendly interface designed for simplicity and efficiency.",
                    href: "/register",
                  },
                  {
                    icon: BarChart3,
                    title: "Data-Driven Insights",
                    desc: "Make informed decisions with comprehensive analytics.",
                    href: "/reports",
                  },
                ].map((item) => (
                  <Link
                    key={item.title}
                    to={item.href}
                    className="homepage-benefit-link flex gap-4 items-start"
                  >
                    <div className="w-12 h-12 bg-primary-foreground/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-primary-foreground mb-1">{item.title}</h3>
                      <p className="text-primary-foreground/80">{item.desc}</p>
                    </div>
                    <ArrowRight className="homepage-benefit-arrow w-4 h-4 mt-1 text-primary-foreground/70" />
                  </Link>
                ))}
              </div>
              <Link to="/register">
                <Button variant="heroOutline" size="xl" className="mt-4">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="relative">
              <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-3xl p-8 border border-primary-foreground/20">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Temperature", value: "24°C", icon: Thermometer },
                    { label: "Humidity", value: "65%", icon: Droplets },
                    { label: "Soil Moisture", value: "42%", icon: Leaf },
                    { label: "Rain Chance", value: "20%", icon: Cloud },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="bg-primary-foreground/10 rounded-2xl p-4 text-center"
                    >
                      <item.icon className="w-8 h-8 text-primary-foreground mx-auto mb-2" />
                      <div className="text-2xl font-bold text-primary-foreground">{item.value}</div>
                      <div className="text-sm text-primary-foreground/70">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-background">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-br from-earth to-earth/80 rounded-3xl p-8 lg:p-16 text-center shadow-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-earth-foreground mb-4">
              Ready to Transform Your Farm?
            </h2>
            <p className="text-lg text-earth-foreground/80 max-w-2xl mx-auto mb-8">
              Join thousands of farmers who are already using AgriIoT to increase yields and reduce costs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="xl" className="bg-background text-foreground hover:bg-background/90 w-full sm:w-auto">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="heroOutline" size="xl" className="w-full sm:w-auto">
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
