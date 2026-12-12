<?php
$host = "localhost";
$username = "root";
$password = "";
$database = "finets_sculpture_db";

$conn = new mysqli($host, $username, $password, $database);
if ($conn->connect_error) {
    die("Database connection failed: " . htmlspecialchars($conn->connect_error));
}
$conn->set_charset("utf8mb4");
?>