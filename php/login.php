<?php
require __DIR__.'/auth.php';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $email = trim($_POST['email'] ?? '');
  $password = $_POST['password'] ?? '';
  if (login($email, $password)) {
    header('Location: /apps/php/dashboard.php');
    exit;
  } else {
    $error = 'Credenciais inválidas';
  }
}
include __DIR__.'/views/header.php';
?>
<h1>Login</h1>
<?php if ($error) { echo "<p style=\"color:red\">".htmlspecialchars($error)."</p>"; } ?>
<form method="post">
<label>Email</label>
<input type="email" name="email" required>
<label>Senha</label>
<input type="password" name="password" required>
<button type="submit">Entrar</button>
</form>
<p><a href="/apps/php/register.php">Criar conta</a></p>
<?php include __DIR__.'/views/footer.php'; ?>
