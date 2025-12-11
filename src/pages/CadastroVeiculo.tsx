import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Plus } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

interface Loja {
  id: string;
  nome: string;
}

const CadastroVeiculo = () => {
  const { user } = useAuth();
  const [placa, setPlaca] = useState("");
  const [modelo, setModelo] = useState("");
  const [lojaId, setLojaId] = useState("");
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLojas();
    }
  }, [user]);

  const fetchLojas = async () => {
    const { data } = await supabase.from("lojas").select("*").order("nome");
    if (data) setLojas(data);
  };

  const formatPlaca = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleaned.length <= 3) {
      return cleaned;
    }
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}`;
  };

  const handlePlacaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPlaca(e.target.value);
    if (formatted.length <= 8) {
      setPlaca(formatted);
    }
  };

  const validatePlaca = (placa: string) => {
    const regex = /^[A-Z]{3}-[0-9]{4}$/;
    return regex.test(placa);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!placa || !modelo || !lojaId) {
      toast.error("Preencha todos os campos");
      return;
    }

    if (!validatePlaca(placa)) {
      toast.error("Placa inválida. Use o formato ABC-1234");
      return;
    }

    if (!user) {
      toast.error("Usuário não autenticado");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("veiculos").insert({
      placa,
      modelo: modelo.trim(),
      loja_id: lojaId,
      user_id: user.id,
    });

    setLoading(false);

    if (error) {
      toast.error("Erro ao cadastrar veículo: " + error.message);
      return;
    }

    toast.success("Veículo cadastrado com sucesso!");
    setPlaca("");
    setModelo("");
    setLojaId("");
  };

  return (
    <DashboardLayout>
      <div className="max-w-lg mx-auto animate-fade-in">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <img src={logo} alt="Logo" className="w-16 h-16" />
            </div>
            <CardTitle className="flex items-center justify-center gap-2">
              <Car className="w-5 h-5" />
              Cadastro de Veículo
            </CardTitle>
            <CardDescription>Cadastre um novo veículo no sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="placa">Placa</Label>
                <Input
                  id="placa"
                  placeholder="ABC-1234"
                  value={placa}
                  onChange={handlePlacaChange}
                  className="font-mono text-lg uppercase"
                />
                <p className="text-xs text-muted-foreground">Formato: ABC-1234</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo</Label>
                <Input
                  id="modelo"
                  placeholder="Ex: Fiat Uno 2020"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="loja">Loja Destino</Label>
                <Select value={lojaId} onValueChange={setLojaId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a loja" />
                  </SelectTrigger>
                  <SelectContent>
                    {lojas.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Nenhuma loja cadastrada
                      </SelectItem>
                    ) : (
                      lojas.map((loja) => (
                        <SelectItem key={loja.id} value={loja.id}>
                          {loja.nome}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {lojas.length === 0 && (
                  <p className="text-xs text-warning">
                    Cadastre uma loja primeiro para poder adicionar veículos
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full gap-2" disabled={loading || lojas.length === 0}>
                <Plus className="w-4 h-4" />
                {loading ? "Cadastrando..." : "Cadastrar Veículo"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CadastroVeiculo;
