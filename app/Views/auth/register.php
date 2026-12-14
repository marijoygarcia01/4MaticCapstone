<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Register | Finets Sculpture Arts</title>
    <style>
        * { box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f3f1ed; min-height: 100vh; display: grid; place-items: center; margin: 0; color: #242424; }
        .card { background: white; padding: 30px; border-radius: 14px; width: min(420px, 92%); box-shadow: 0 8px 30px #0001; }
        label { display: block; margin: 14px 0 6px; }
        input { width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px; }
        button { width: 100%; padding: 13px; margin-top: 20px; border: 0; border-radius: 8px; background: #d99b36; font-weight: bold; cursor: pointer; }
        .msg { padding: 10px; background: #fff0ed; border-radius: 7px; color: #9b2c20; }
        a { color: #9a6717; }
    </style>
</head>
<body>
    <div class="card">
        <h2>Create Account</h2>
        <p>Finets Sculpture Arts</p>
        <?php if (! empty($message)): ?>
            <div class="msg"><?= esc($message) ?></div>
        <?php endif ?>
        <form method="post" action="<?= site_url('register') ?>">
            <?= csrf_field() ?>
            <label for="full_name">Full name</label>
            <input id="full_name" name="full_name" required maxlength="100">
            <label for="email">Email</label>
            <input id="email" type="email" name="email" required maxlength="100">
            <label for="password">Password</label>
            <input id="password" type="password" name="password" required minlength="8">
            <label for="confirm_password">Confirm password</label>
            <input id="confirm_password" type="password" name="confirm_password" required minlength="8">
            <button type="submit">Register</button>
        </form>
        <p>Already registered? <a href="<?= site_url('login') ?>">Log in</a></p>
    </div>
</body>
</html>
