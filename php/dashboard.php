<?php
require __DIR__.'/auth.php';
require_login();
$qPlaca = trim($_GET['placa'] ?? '');
$qLoja = trim($_GET['loja'] ?? '');
$qDate = trim($_GET['date'] ?? '');
$sql = "SELECT v.id,v.placa,v.modelo,v.created_at,v.loja_id,l.nome AS loja_nome FROM veiculos v LEFT JOIN lojas l ON v.loja_id=l.id WHERE 1";
$params = [];
if ($qPlaca !== '') { $sql .= " AND v.placa LIKE ?"; $params[] = '%'.$qPlaca.'%'; }
if ($qLoja !== '') { $sql .= " AND v.loja_id = ?"; $params[] = $qLoja; }
if ($qDate !== '') { $sql .= " AND DATE(v.created_at)=?"; $params[] = $qDate; }
$sql .= " ORDER BY v.created_at DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();
$lojas = $pdo->query("SELECT id,nome FROM lojas ORDER BY nome")->fetchAll();
include __DIR__.'/views/header.php';
?>
<h1>Lista de Veículos</h1>
<form method="get">
<input name="placa" placeholder="Buscar por placa" value="<?php echo htmlspecialchars($qPlaca); ?>">
<select name="loja">
<option value="">Todas as lojas</option>
<?php foreach($lojas as $l){ ?>
<option value="<?php echo $l['id']; ?>" <?php if($qLoja==strval($l['id'])) echo 'selected'; ?>><?php echo htmlspecialchars($l['nome']); ?></option>
<?php } ?>
</select>
<input type="date" name="date" value="<?php echo htmlspecialchars($qDate); ?>">
<button type="submit">Filtrar</button>
<a href="/apps/php/veiculos.php">Cadastrar Veículo</a>
</form>
<table border="1" cellpadding="6">
<tr><th>Placa</th><th>Modelo</th><th>Loja</th><th>Data</th><th>Ações</th></tr>
<?php foreach($rows as $r){ ?>
<tr>
<td><?php echo htmlspecialchars($r['placa']); ?></td>
<td><?php echo htmlspecialchars($r['modelo']); ?></td>
<td><?php echo htmlspecialchars($r['loja_nome'] ?: '-'); ?></td>
<td><?php echo htmlspecialchars(date('d/m/Y',strtotime($r['created_at']))); ?></td>
<td>
<a href="/apps/php/veiculos.php?edit=<?php echo $r['id']; ?>">Editar</a>
<a href="/apps/php/veiculos.php?delete=<?php echo $r['id']; ?>" onclick="return confirm('Excluir?')">Excluir</a>
</td>
</tr>
<?php } ?>
</table>
<p>Total: <?php echo count($rows); ?> veículo(s)</p>
<?php include __DIR__.'/views/footer.php'; ?>
