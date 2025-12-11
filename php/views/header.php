<?php
$u = function_exists('current_user') ? current_user() : null;
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Apps</title>
<link rel="stylesheet" href="/apps/php/style.css">
</head>
<body>
<nav>
<a href="/apps/php/dashboard.php">Dashboard</a>
<a href="/apps/php/lojas.php">Lojas</a>
<a href="/apps/php/veiculos.php">Veículos</a>
<?php if ($u) { ?>
<span><?php echo htmlspecialchars($u['email']); ?></span>
<a href="/apps/php/logout.php">Sair</a>
<?php } ?>
</nav>
<main>
