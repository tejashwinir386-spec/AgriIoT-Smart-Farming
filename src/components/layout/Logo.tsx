import { Link } from "react-router-dom";

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: "default" | "light";
}

export function Logo({ className = "", showText = true, variant = "default" }: LogoProps) {
  const textColor = variant === "light" ? "text-earth-foreground" : "text-foreground";
  
  return (
    <Link to="/" className={`flex items-center gap-3 group transition-all duration-300 ${className}`}>
      <div className="relative">
        {/* Animated outer ring */}
        <div className="absolute -inset-1.5 bg-primary/20 rounded-full blur-sm group-hover:bg-primary/30 transition-all duration-500 animate-pulse" />
        
        {/* Main logo SVG */}
        <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 group-hover:shadow-primary/30 transition-all duration-300 overflow-hidden">
          {/* Circuit patterns in background */}
          <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 100 100">
            <circle cx="20" cy="20" r="2" fill="white" />
            <circle cx="80" cy="80" r="2" fill="white" />
            <path d="M20 20 L50 50 L80 80" stroke="white" strokeWidth="0.5" fill="none" />
          </svg>
          
          <svg 
            viewBox="0 0 24 24" 
            className="w-7 h-7 text-primary-foreground transform group-hover:rotate-6 transition-transform duration-300"
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            <path d="M12 22v-10" />
            <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.3" stroke="none" />
          </svg>
        </div>
      </div>
      
      {showText && (
        <div className="flex flex-col -gap-1">
          <span className={`text-xl font-black tracking-tighter ${textColor} leading-none`}>
            AGRI<span className="text-primary italic">IoT</span>
          </span>
          <span className={`text-[10px] uppercase tracking-[0.2em] font-medium ${variant === 'light' ? 'text-earth-foreground/60' : 'text-muted-foreground'} leading-none`}>
            Smart Farming
          </span>
        </div>
      )}
    </Link>
  );
}
