<?php
require __DIR__.'/auth.php';
require_login();
$editId = isset($_GET['edit']) ? intval($_GET['edit']) : 0;
$deleteId = isset($_GET['delete']) ? intval($_GET['delete']) : 0;
$msg = '';
if ($deleteId) {
  $stmt = $pdo->prepare("DELETE FROM veiculos WHERE id=?");
  $stmt->execute([$deleteId]);
  header("Location: /apps/php/dashboard.php");
  exit;
}
$lojas = $pdo->query("SELECT id,nome FROM lojas ORDER BY nome")->fetchAll();
$placa = '';
$modelo = '';
$loja_id = '';
if ($editId) {
  $stmt = $pdo->prepare("SELECT placa,modelo,loja_id FROM veiculos WHERE id=?");
  $stmt->execute([$editId]);
  $v = $stmt->fetch();
  if ($v) { $placa = $v['placa']; $modelo = $v['modelo']; $loja_id = strval($v['loja_id']); }
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $placa = strtoupper(trim($_POST['placa'] ?? ''));
  $modelo = trim($_POST['modelo'] ?? '');
  $loja_id = intval($_POST['loja_id'] ?? 0);
  if (!preg_match('/^[A-Z]{3}-[0-9]{4}$/', $placa)) { $msg = 'Placa inválida, use ABC-1234'; }
  else if ($modelo === '' || !$loja_id) { $msg = 'Preencha todos os campos'; }
  else {
    if ($editId) {
      $stmt = $pdo->prepare("UPDATE veiculos SET placa=?,modelo=?,loja_id=? WHERE id=?");
      $stmt->execute([$placa, $modelo, $loja_id, $editId]);
      $msg = 'Veículo atualizado';
    } else {
      $stmt = $pdo->prepare("INSERT INTO veiculos(placa,modelo,loja_id) VALUES(?,?,?)");
      $stmt->execute([$placa, $modelo, $loja_id]);
      $msg = 'Veículo criado';
    }
    header("Location: /apps/php/dashboard.php");
    exit;
  }
}
include __DIR__.'/views/header.php';
?>
<h1><?php echo $editId ? 'Editar Veículo' : 'Cadastrar Veículo'; ?></h1>
<?php if($msg){ echo "<p style=\"color:red\">".htmlspecialchars($msg)."</p>"; } ?>
<form method="post">
<label>Placa</label>
<input name="placa" value="<?php echo htmlspecialchars($placa); ?>" placeholder="ABC-1234" required>
<label>Modelo</label>
<input name="modelo" value="<?php echo htmlspecialchars($modelo); ?>" required>
<label>Loja</label>
<select name="loja_id" required>
<option value="">Selecione</option>
<?php foreach($lojas as $l){ ?>
<option value="<?php echo $l['id']; ?>" <?php if($loja_id==strval($l['id'])) echo 'selected'; ?>><?php echo htmlspecialchars($l['nome']); ?></option>
<?php } ?>
</select>
<button type="submit">Salvar</button>
</form>
<?php include __DIR__.'/views/footer.php'; ?>
