<?php
session_start();
require_once "db_connect.php";
$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $name = trim($_POST["full_name"] ?? "");
    $email = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";
    $confirm = $_POST["confirm_password"] ?? "";

    if ($name === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = "Please enter your name and a valid email.";
    } elseif (strlen($password) < 8) {
        $message = "Password must be at least 8 characters.";
    } elseif ($password !== $confirm) {
        $message = "Passwords do not match.";
    } else {
        $check = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
        $check->bind_param("s", $email);
        $check->execute();
        if ($check->get_result()->num_rows > 0) {
            $message = "Email is already registered.";
        } else {
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $role = "Customer";
            $stmt = $conn->prepare("INSERT INTO users (full_name,email,password,role) VALUES (?,?,?,?)");
            $stmt->bind_param("ssss", $name, $email, $hash, $role);
            if ($stmt->execute()) {
                $uid = $stmt->insert_id;
                $customer = $conn->prepare("INSERT INTO customers (user_id) VALUES (?)");
                $customer->bind_param("i", $uid);
                $customer->execute();
                header("Location: login.php?registered=1");
                exit();
            } else {
                $message = "Registration failed. Please try again.";
            }
        }
    }
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Register | Finets Sculpture Arts</title>
<style>
*{box-sizing:border-box}body{font-family:Arial;background:#f3f1ed;min-height:100vh;display:grid;place-items:center;margin:0;color:#242424}
.card{background:white;padding:30px;border-radius:14px;width:min(420px,92%);box-shadow:0 8px 30px #0001}
label{display:block;margin:14px 0 6px}input{width:100%;padding:12px;border:1px solid #ccc;border-radius:8px}
button{width:100%;padding:13px;margin-top:20px;border:0;border-radius:8px;background:#d99b36;font-weight:bold;cursor:pointer}
.msg{padding:10px;background:#fff0ed;border-radius:7px;color:#9b2c20}a{color:#9a6717}
</style></head><body><div class="card">
<h2>Create Account</h2><p>Finets Sculpture Arts</p>
<?php if($message): ?><div class="msg"><?= htmlspecialchars($message) ?></div><?php endif; ?>
<form method="post">
<label>Full name</label><input name="full_name" required maxlength="100">
<label>Email</label><input type="email" name="email" required maxlength="100">
<label>Password</label><input type="password" name="password" required minlength="8">
<label>Confirm password</label><input type="password" name="confirm_password" required minlength="8">
<button type="submit">Register</button>
</form><p>Already registered? <a href="login.php">Log in</a></p>
</div></body></html>