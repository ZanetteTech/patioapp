import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Store, Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Loja {
  id: string;
  nome: string;
  created_at: string;
}

const CadastroLoja = () => {
  const { user } = useAuth();
  const [nome, setNome] = useState("");
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingLoja, setEditingLoja] = useState<Loja | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingLoja, setDeletingLoja] = useState<Loja | null>(null);

  useEffect(() => {
    if (user) {
      fetchLojas();
    }
  }, [user]);

  const fetchLojas = async () => {
    const { data, error } = await supabase
      .from("lojas")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setLojas(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome.trim()) {
      toast.error("Preencha o nome da loja");
      return;
    }

    if (!user) {
      toast.error("Usuário não autenticado");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("lojas").insert({
      nome: nome.trim(),
      user_id: user.id,
    });

    setLoading(false);

    if (error) {
      toast.error("Erro ao cadastrar loja: " + error.message);
      return;
    }

    toast.success("Loja cadastrada com sucesso!");
    setNome("");
    fetchLojas();
  };

  const openDeleteDialog = (loja: Loja) => {
    setDeletingLoja(loja);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingLoja) return;

    const { error } = await supabase.from("lojas").delete().eq("id", deletingLoja.id);

    if (error) {
      toast.error("Erro ao excluir loja: " + error.message);
      return;
    }

    toast.success("Loja excluída com sucesso!");
    setDeleteDialogOpen(false);
    setDeletingLoja(null);
    fetchLojas();
  };

  const openEditDialog = (loja: Loja) => {
    setEditingLoja(loja);
    setEditNome(loja.nome);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingLoja) return;

    if (!editNome.trim()) {
      toast.error("Preencha o nome da loja");
      return;
    }

    setEditLoading(true);

    const { error } = await supabase
      .from("lojas")
      .update({ nome: editNome.trim() })
      .eq("id", editingLoja.id);

    setEditLoading(false);

    if (error) {
      toast.error("Erro ao atualizar loja: " + error.message);
      return;
    }

    toast.success("Loja atualizada com sucesso!");
    setEditDialogOpen(false);
    fetchLojas();
  };

  return (
    <DashboardLayout>
      <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="w-5 h-5" />
              Nova Loja
            </CardTitle>
            <CardDescription>Cadastre uma nova loja no sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Loja</Label>
                <Input
                  id="nome"
                  placeholder="Digite o nome da loja"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full gap-2" disabled={loading}>
                <Plus className="w-4 h-4" />
                {loading ? "Cadastrando..." : "Cadastrar Loja"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>Lojas Cadastradas</CardTitle>
            <CardDescription>Total: {lojas.length} loja(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary">
                    <TableHead>Nome</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lojas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        Nenhuma loja cadastrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    lojas.map((loja) => (
                      <TableRow key={loja.id}>
                        <TableCell className="font-medium">{loja.nome}</TableCell>
                        <TableCell>
                          {format(new Date(loja.created_at), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-primary hover:text-primary"
                              onClick={() => openEditDialog(loja)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => openDeleteDialog(loja)}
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
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Loja</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-nome">Nome da Loja</Label>
              <Input
                id="edit-nome"
                value={editNome}
                onChange={(e) => setEditNome(e.target.value)}
              />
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
              Tem certeza que deseja excluir a loja{" "}
              <span className="font-semibold">{deletingLoja?.nome}</span>?
              Esta ação não pode ser desfeita e todos os veículos associados podem ser afetados.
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

export default CadastroLoja;