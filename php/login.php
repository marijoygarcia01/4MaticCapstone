<?php
session_start();
require_once "db_connect.php";
if (isset($_SESSION["user_id"])) { header("Location: dashboard.php"); exit(); }

$message = isset($_GET["registered"]) ? "Registration successful. Please log in." : "";
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $email = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";

    $stmt = $conn->prepare("SELECT user_id,full_name,email,password,role FROM users WHERE email=?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if ($user && password_verify($password, $user["password"])) {
        session_regenerate_id(true);
        $_SESSION["user_id"] = (int)$user["user_id"];
        $_SESSION["full_name"] = $user["full_name"];
        $_SESSION["email"] = $user["email"];
        $_SESSION["role"] = $user["role"];

        $log = $conn->prepare("INSERT INTO login_history (user_id,login_status) VALUES (?,'Success')");
        $log->bind_param("i", $user["user_id"]);
        $log->execute();
        $_SESSION["login_id"] = $log->insert_id;

        header("Location: dashboard.php");
        exit();
    } else {
        $failed = $conn->prepare("INSERT INTO login_history (user_id,attempted_email,login_status) VALUES (NULL,?,'Failed')");
        $failed->bind_param("s", $email);
        $failed->execute();
        $message = "Incorrect email or password.";
    }
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Login | Finets Sculpture Arts</title>
<style>
*{box-sizing:border-box}body{font-family:Arial;background:#f3f1ed;min-height:100vh;display:grid;place-items:center;margin:0;color:#242424}
.card{background:white;padding:30px;border-radius:14px;width:min(420px,92%);box-shadow:0 8px 30px #0001}
label{display:block;margin:14px 0 6px}input{width:100%;padding:12px;border:1px solid #ccc;border-radius:8px}
button{width:100%;padding:13px;margin-top:20px;border:0;border-radius:8px;background:#d99b36;font-weight:bold;cursor:pointer}
.msg{padding:10px;background:#f1f7ed;border-radius:7px;color:#356323}a{color:#9a6717}
</style></head><body><div class="card">
<h2>Welcome Back</h2><p>Log in to Finets Sculpture Arts</p>
<?php if($message): ?><div class="msg"><?= htmlspecialchars($message) ?></div><?php endif; ?>
<form method="post">
<label>Email</label><input type="email" name="email" required>
<label>Password</label><input type="password" name="password" required>
<button type="submit">Log In</button>
</form><p>No account? <a href="register.php">Create an account</a></p>
</div></body></html>