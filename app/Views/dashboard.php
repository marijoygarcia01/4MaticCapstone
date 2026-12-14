<?= $this->extend('layout') ?>

<?= $this->section('content') ?>

<div class="sidebar">
    <ul>
        <li>Dashboard</li>
        <li>Products</li>
        <li>Stocks</li>
        <li>Suppliers</li>
        <li>Users</li>
    </ul>
</div>

<div class="main">
    <div class="header">
        <h3>HELLO, <?= esc(strtoupper($full_name)) ?>!</h3>
        <input type="text" placeholder="Search">
        <a href="<?= site_url('logout') ?>">Log out</a>
    </div>

    <div class="cards">
        <div class="card">
            <h4>Products</h4>
            <p><?= $products ?></p>
        </div>

        <div class="card">
            <h4>Stocks</h4>
            <p><?= $stocks ?></p>
        </div>

        <div class="card">
            <h4>Login Attempts</h4>
            <p><?= $loginAttempts ?></p>
        </div>
    </div>
</div>

<div class="content">
    <div class="chart"> 
        <h4>Finances</h4>
        <canvas id="chart"></canvas>
    </div>

    <div class="team">
        <h4>Team</h4>
        <div class="member">John</div>
        <div class="member">Jane</div>
        <div class="member">Doe</div>
    </div>
</div>

<?= $this->endSection() ?>
