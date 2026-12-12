<?php
session_start();
if (!isset($_SESSION["user_id"])) { header("Location: login.php"); exit(); }
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Dashboard</title></head>
<body style="font-family:Arial;background:#f3f1ed;padding:40px">
<h1>Welcome, <?= htmlspecialchars($_SESSION["full_name"]) ?>!</h1>
<p>Role: <?= htmlspecialchars($_SESSION["role"]) ?></p>
<p>Your login activity has been saved.</p>
<a href="logout.php">Log out</a>
</body></html>