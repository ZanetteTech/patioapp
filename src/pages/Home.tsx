import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import logo from "@/assets/logo.png";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center gap-8 animate-fade-in">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl" />
          <img
            src={logo}
            alt="Logo"
            className="w-40 h-40 relative z-10"
          />
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
            Sistema Veicular
          </h1>
          <p className="text-muted-foreground">
            Gerenciamento de veículos e lojas
          </p>
        </div>

        <Button
          size="lg"
          className="gap-2 px-8 py-6 text-lg font-semibold"
          onClick={() => navigate("/login")}
        >
          <LogIn className="w-5 h-5" />
          Acessar Sistema
        </Button>
      </div>
    </div>
  );
};

export default Home;
