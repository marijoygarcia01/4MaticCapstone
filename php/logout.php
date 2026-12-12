<?php
session_start();
require_once "db_connect.php";
if (!empty($_SESSION["login_id"]) && !empty($_SESSION["user_id"])) {
    $stmt = $conn->prepare("UPDATE login_history SET logout_date=NOW() WHERE login_id=? AND user_id=?");
    $stmt->bind_param("ii", $_SESSION["login_id"], $_SESSION["user_id"]);
    $stmt->execute();
}
$_SESSION = [];
session_destroy();
header("Location: login.php");
exit();
?>