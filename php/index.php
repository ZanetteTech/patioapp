<?php
require __DIR__.'/auth.php';
if (current_user()) {
  header('Location: /apps/php/dashboard.php');
} else {
  header('Location: /apps/php/login.php');
}
exit;
?>
