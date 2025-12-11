<?php
require __DIR__.'/auth.php';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $email = trim($_POST['email'] ?? '');
  $password = $_POST['password'] ?? '';
  if (!$email || !$password) {
    $error = 'Preencha os campos';
  } else if (register_user($email, $password)) {
    header('Location: /apps/php/dashboard.php');
    exit;
  } else {
    $error = 'Email já existe';
  }
}
include __DIR__.'/views/header.php';
?>
<h1>Registrar</h1>
<?php if ($error) { echo "<p style=\"color:red\">".htmlspecialchars($error)."</p>"; } ?>
<form method="post">
<label>Email</label>
<input type="email" name="email" required>
<label>Senha</label>
<input type="password" name="password" required>
<button type="submit">Registrar</button>
</form>
<p><a href="/apps/php/login.php">Login</a></p>
<?php include __DIR__.'/views/footer.php'; ?>
