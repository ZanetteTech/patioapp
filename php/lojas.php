<?php
require __DIR__.'/auth.php';
require_login();
$nome = trim($_POST['nome'] ?? '');
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  if ($nome !== '') {
    $stmt = $pdo->prepare("INSERT INTO lojas(nome) VALUES(?)");
    $stmt->execute([$nome]);
    $msg = 'Loja criada';
  } else { $msg = 'Informe o nome'; }
}
$rows = $pdo->query("SELECT id,nome FROM lojas ORDER BY nome")->fetchAll();
include __DIR__.'/views/header.php';
?>
<h1>Lojas</h1>
<form method="post">
<input name="nome" placeholder="Nome da loja" value="">
<button type="submit">Salvar</button>
</form>
<?php if($msg){ echo "<p>".htmlspecialchars($msg)."</p>"; } ?>
<table border="1" cellpadding="6">
<tr><th>ID</th><th>Nome</th></tr>
<?php foreach($rows as $r){ ?>
<tr><td><?php echo $r['id']; ?></td><td><?php echo htmlspecialchars($r['nome']); ?></td></tr>
<?php } ?>
</table>
<?php include __DIR__.'/views/footer.php'; ?>
