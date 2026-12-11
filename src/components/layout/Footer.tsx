import { Mail, Phone, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  const { pathname } = useLocation();
  const isHomepage = pathname === "/";
  const footerClass = isHomepage
    ? "bg-earth text-earth-foreground"
    : "bg-card text-card-foreground border-t border-border";
  const subtleTextClass = isHomepage
    ? "text-earth-foreground/70"
    : "text-muted-foreground";
  const iconClass = isHomepage ? "text-earth-foreground/80" : "text-primary";
  const dividerClass = isHomepage
    ? "border-earth-foreground/20"
    : "border-border";

  return (
    <footer className={footerClass}>
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Logo variant={isHomepage ? "light" : "default"} />
            <p className={`${subtleTextClass} text-sm leading-relaxed`}>
              Empowering farmers with smart IoT solutions for sustainable and efficient agriculture.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Quick Links</h4>
            <ul className="space-y-2">
              {["Dashboard", "Irrigation", "Weather", "About"].map((item) => (
                <li key={item}>
                  <Link
                    to={`/${item.toLowerCase()}`}
                    className={`${subtleTextClass} ${isHomepage ? "hover:text-earth-foreground" : "hover:text-primary"} transition-colors text-sm`}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Features</h4>
            <ul className="space-y-2">
              {["Real-time Monitoring", "Smart Irrigation", "Weather Alerts", "Crop Health AI"].map((item) => (
                <li key={item}>
                  <span className={`${subtleTextClass} text-sm`}>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Contact</h4>
            <ul className="space-y-3">
              <li className={`flex items-center gap-3 ${subtleTextClass} text-sm`}>
                <Mail className={`w-4 h-4 ${iconClass}`} />
                support@agriiot.com
              </li>
              <li className={`flex items-center gap-3 ${subtleTextClass} text-sm`}>
                <Phone className={`w-4 h-4 ${iconClass}`} />
                +1 (555) 123-4567
              </li>
              <li className={`flex items-center gap-3 ${subtleTextClass} text-sm`}>
                <MapPin className={`w-4 h-4 ${iconClass}`} />
                Agricultural Innovation Hub
              </li>
            </ul>
          </div>
        </div>

        <div className={`border-t ${dividerClass} mt-12 pt-8 text-center`}>
          <p className={`${subtleTextClass} text-sm`}>
            © {new Date().getFullYear()} AgriIoT. All rights reserved. Smart Farming for a Better Tomorrow.
          </p>
        </div>
      </div>
    </footer>
  );
}
