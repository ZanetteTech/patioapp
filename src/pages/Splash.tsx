import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";

const Splash = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 100);

    const timeout = setTimeout(() => {
      navigate("/home");
    }, 10000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-8">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse-glow" />
          <img
            src={logo}
            alt="Logo"
            className="w-32 h-32 relative z-10 animate-scale-in"
          />
        </div>

        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <h1 className="text-2xl font-display font-bold text-foreground">
            Sistema Veicular
          </h1>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Conectando</span>
            <span className="flex gap-1">
              <span className="loading-dot">.</span>
              <span className="loading-dot">.</span>
              <span className="loading-dot">.</span>
            </span>
          </div>

          <div className="w-64 h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-100 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="text-sm text-muted-foreground">{progress}%</span>
        </div>
      </div>
    </div>
  );
};

export default Splash;
