import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Search, Download, FileText, Calendar, FileSpreadsheet, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

interface Veiculo {
  id: string;
  placa: string;
  modelo: string;
  created_at: string;
  loja_id: string;
  lojas: {
    nome: string;
  };
}

interface Loja {
  id: string;
  nome: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [searchPlaca, setSearchPlaca] = useState("");
  const [filterLoja, setFilterLoja] = useState<string>("all");
  const [filterDate, setFilterDate] = useState("");
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingVeiculo, setEditingVeiculo] = useState<Veiculo | null>(null);
  const [editPlaca, setEditPlaca] = useState("");
  const [editModelo, setEditModelo] = useState("");
  const [editLojaId, setEditLojaId] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingVeiculo, setDeletingVeiculo] = useState<Veiculo | null>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);

    try {
      const [veiculosRes, lojasRes] = await Promise.all([
        supabase
          .from("veiculos")
          .select("*, lojas(nome)")
          .order("created_at", { ascending: false }),
        supabase.from("lojas").select("*"),
      ]);

      if (veiculosRes.error) toast.error("Erro ao carregar veículos: " + veiculosRes.error.message);
      if (lojasRes.error) toast.error("Erro ao carregar lojas: " + lojasRes.error.message);

      if (veiculosRes.data) setVeiculos(veiculosRes.data);
      if (lojasRes.data) setLojas(lojasRes.data);
    } catch (_) {
      toast.error("Falha de conexão ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  const filteredVeiculos = veiculos.filter((v) => {
    const matchPlaca = v.placa.toLowerCase().includes(searchPlaca.toLowerCase());
    const matchLoja = filterLoja === "all" || v.loja_id === filterLoja;
    const matchDate = !filterDate || v.created_at.startsWith(filterDate);
    return matchPlaca && matchLoja && matchDate;
  });

  const generatePDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text("Relatório de Veículos", 14, 22);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}`, 14, 30);

    autoTable(doc, {
      startY: 40,
      head: [["Placa", "Modelo", "Loja", "Data de Cadastro"]],
      body: filteredVeiculos.map((v) => [
        v.placa,
        v.modelo,
        v.lojas?.nome || "-",
        format(new Date(v.created_at), "dd/MM/yyyy", { locale: ptBR }),
      ]),
      theme: "striped",
      headStyles: { fillColor: [34, 139, 34] },
    });

    return doc;
  };

  const handleDownloadPDF = () => {
    const doc = generatePDF();
    doc.save(`veiculos_${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast.success("PDF baixado com sucesso!");
  };

  

  const handleDownloadExcel = () => {
    const data = filteredVeiculos.map((v) => ({
      Placa: v.placa,
      Modelo: v.modelo,
      Loja: v.lojas?.nome || "-",
      "Data de Cadastro": format(new Date(v.created_at), "dd/MM/yyyy", { locale: ptBR }),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Veículos");

    worksheet["!cols"] = [
      { wch: 12 },
      { wch: 25 },
      { wch: 20 },
      { wch: 18 },
    ];

    XLSX.writeFile(workbook, `veiculos_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast.success("Excel baixado com sucesso!");
  };

  const formatPlaca = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleaned.length <= 3) {
      return cleaned;
    }
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}`;
  };

  const handleEditPlacaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPlaca(e.target.value);
    if (formatted.length <= 8) {
      setEditPlaca(formatted);
    }
  };

  const openEditDialog = (veiculo: Veiculo) => {
    setEditingVeiculo(veiculo);
    setEditPlaca(veiculo.placa);
    setEditModelo(veiculo.modelo);
    setEditLojaId(veiculo.loja_id);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingVeiculo) return;

    const regex = /^[A-Z]{3}-[0-9]{4}$/;
    if (!regex.test(editPlaca)) {
      toast.error("Placa inválida. Use o formato ABC-1234");
      return;
    }

    if (!editModelo.trim() || !editLojaId) {
      toast.error("Preencha todos os campos");
      return;
    }

    setEditLoading(true);

    const { error } = await supabase
      .from("veiculos")
      .update({
        placa: editPlaca,
        modelo: editModelo.trim(),
        loja_id: editLojaId,
      })
      .eq("id", editingVeiculo.id);

    setEditLoading(false);

    if (error) {
      toast.error("Erro ao atualizar veículo: " + error.message);
      return;
    }

    toast.success("Veículo atualizado com sucesso!");
    setEditDialogOpen(false);
    fetchData();
  };

  const openDeleteDialog = (veiculo: Veiculo) => {
    setDeletingVeiculo(veiculo);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVeiculo) return;

    const { error } = await supabase
      .from("veiculos")
      .delete()
      .eq("id", deletingVeiculo.id);

    if (error) {
      toast.error("Erro ao excluir veículo: " + error.message);
      return;
    }

    toast.success("Veículo excluído com sucesso!");
    setDeleteDialogOpen(false);
    setDeletingVeiculo(null);
    fetchData();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Lista de Veículos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por placa..."
                  value={searchPlaca}
                  onChange={(e) => setSearchPlaca(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={filterLoja} onValueChange={setFilterLoja}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filtrar por loja" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as lojas</SelectItem>
                  {lojas.map((loja) => (
                    <SelectItem key={loja.id} value={loja.id}>
                      {loja.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="pl-10 w-full md:w-44"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <Button onClick={handleDownloadPDF} variant="secondary" className="gap-2">
                  <Download className="w-4 h-4" />
                  PDF
                </Button>
                <Button onClick={handleDownloadExcel} variant="secondary" className="gap-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  Excel
                </Button>
              </div>
            </div>

            {/* Table */}
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary">
                    <TableHead>Placa</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Loja</TableHead>
                    <TableHead>Data de Cadastro</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Carregando...
                      </TableCell>
                    </TableRow>
                  ) : filteredVeiculos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Nenhum veículo encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredVeiculos.map((veiculo) => (
                      <TableRow key={veiculo.id}>
                        <TableCell className="font-mono font-semibold">{veiculo.placa}</TableCell>
                        <TableCell>{veiculo.modelo}</TableCell>
                        <TableCell>{veiculo.lojas?.nome || "-"}</TableCell>
                        <TableCell>
                          {format(new Date(veiculo.created_at), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(veiculo)}
                              className="text-primary hover:text-primary"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDeleteDialog(veiculo)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="text-sm text-muted-foreground">
              Total: {filteredVeiculos.length} veículo(s)
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Veículo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-placa">Placa</Label>
              <Input
                id="edit-placa"
                value={editPlaca}
                onChange={handleEditPlacaChange}
                className="font-mono text-lg uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-modelo">Modelo</Label>
              <Input
                id="edit-modelo"
                value={editModelo}
                onChange={(e) => setEditModelo(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-loja">Loja Destino</Label>
              <Select value={editLojaId} onValueChange={setEditLojaId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a loja" />
                </SelectTrigger>
                <SelectContent>
                  {lojas.map((loja) => (
                    <SelectItem key={loja.id} value={loja.id}>
                      {loja.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditSubmit} disabled={editLoading}>
              {editLoading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o veículo{" "}
              <span className="font-semibold">{deletingVeiculo?.placa}</span>?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      
    </DashboardLayout>
  );
};

export default Dashboard;
