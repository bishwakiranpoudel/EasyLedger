import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface SplashScreenProps {
  message?: string;
}

export function SplashScreen({ message }: SplashScreenProps) {
  const { t, language } = useLanguage();
  
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-background via-background to-muted overflow-hidden relative">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="flex flex-col items-center space-y-8 relative z-10">
        {/* Main Logo with orbiting elements */}
        <div className="relative flex items-center justify-center">
          {/* Orbiting circles */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute w-32 h-32 border-2 border-primary/20 rounded-full animate-spin" style={{ animationDuration: '8s' }}></div>
            <div className="absolute w-32 h-32 border-2 border-primary/20 rounded-full animate-spin" style={{ animationDuration: '8s', animationDirection: 'reverse' }}></div>
          </div>
          
          {/* Pulsating center glow */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute w-24 h-24 bg-primary/20 rounded-full animate-ping"></div>
            <div className="absolute w-20 h-20 bg-primary/30 rounded-full animate-pulse"></div>
          </div>

          {/* Main logo icon */}
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-2xl transform transition-transform hover:scale-105">
            <svg
              className="h-14 w-14"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </div>

          {/* Orbiting dots */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              className="absolute w-3 h-3 bg-primary rounded-full"
              style={{ 
                transform: 'rotate(0deg) translateX(4rem) rotate(0deg)',
                animation: 'orbit 3s linear infinite'
              }}
            ></div>
            <div 
              className="absolute w-2 h-2 bg-primary/60 rounded-full"
              style={{ 
                transform: 'rotate(120deg) translateX(4rem) rotate(-120deg)',
                animation: 'orbit 3s linear infinite'
              }}
            ></div>
            <div 
              className="absolute w-2 h-2 bg-primary/40 rounded-full"
              style={{ 
                transform: 'rotate(240deg) translateX(4rem) rotate(-240deg)',
                animation: 'orbit 3s linear infinite'
              }}
            ></div>
          </div>
        </div>

        {/* Loading Spinner with pulse */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <div className="absolute inset-0 h-10 w-10 animate-ping text-primary/30"></div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse"></div>
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <p className="text-lg font-medium text-foreground animate-pulse">
            {message || (language === "ne" ? "लोड हुँदैछ..." : "Loading...")}
          </p>
        </div>

        {/* App Name with fade animation */}
        <div className="mt-4 text-center animate-fade-in">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            {language === "ne" ? "EasyLedger" : "EasyLedger"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground animate-pulse">
            {language === "ne"
              ? "आफ्नो व्यवसायको लेखा व्यवस्थापन"
              : "Manage your business accounts"}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes orbit {
          from {
            transform: rotate(0deg) translateX(4rem) rotate(0deg);
          }
          to {
            transform: rotate(360deg) translateX(4rem) rotate(-360deg);
          }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  );
}

