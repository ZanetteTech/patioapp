<?php
require __DIR__.'/db.php';
function current_user() {
  if (!isset($_SESSION['user_id'])) return null;
  global $pdo;
  $stmt = $pdo->prepare("SELECT id,email,created_at FROM users WHERE id=?");
  $stmt->execute([$_SESSION['user_id']]);
  return $stmt->fetch() ?: null;
}
function require_login() {
  if (!isset($_SESSION['user_id'])) {
    header("Location: /apps/php/login.php");
    exit;
  }
}
function login($email, $password) {
  global $pdo;
  $stmt = $pdo->prepare("SELECT id,password_hash FROM users WHERE email=?");
  $stmt->execute([$email]);
  $user = $stmt->fetch();
  if ($user && password_verify($password, $user['password_hash'])) {
    $_SESSION['user_id'] = $user['id'];
    return true;
  }
  return false;
}
function register_user($email, $password) {
  global $pdo;
  $stmt = $pdo->prepare("SELECT id FROM users WHERE email=?");
  $stmt->execute([$email]);
  if ($stmt->fetch()) return false;
  $hash = password_hash($password, PASSWORD_DEFAULT);
  $stmt = $pdo->prepare("INSERT INTO users(email,password_hash) VALUES(?,?)");
  $stmt->execute([$email, $hash]);
  $_SESSION['user_id'] = $pdo->lastInsertId();
  return true;
}
function logout() {
  session_destroy();
  header("Location: /apps/php/login.php");
  exit;
}
?>
