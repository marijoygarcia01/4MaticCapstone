CREATE DATABASE IF NOT EXISTS finets_sculpture_db
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE finets_sculpture_db;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin','Staff','Customer') NOT NULL DEFAULT 'Customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    phone VARCHAR(20) NULL,
    address TEXT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE login_history (
    login_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    attempted_email VARCHAR(100) NULL,
    login_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    logout_date DATETIME NULL,
    login_status ENUM('Success','Failed') NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_login_user_date (user_id, login_date)
);

CREATE TABLE sculptures (
    sculpture_id INT AUTO_INCREMENT PRIMARY KEY,
    sculpture_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    category VARCHAR(100) NULL,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    image VARCHAR(255) NULL,
    model_3d VARCHAR(255) NULL,
    stock INT NOT NULL DEFAULT 0,
    status ENUM('Available','Out of Stock','Hidden') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO sculptures
(sculpture_name,description,category,price,image,model_3d,stock,status)
VALUES
('Spider Hero','Detailed superhero collectible sculpture.','Action Figure',8500.00,'spider_hero.jpg','spider_hero.glb',5,'Available'),
('Knight Warrior','Armored fantasy collectible sculpture.','Fantasy',12000.00,'knight_warrior.jpg','knight_warrior.glb',3,'Available'),
('Dragon Guardian','Decorative fantasy dragon sculpture.','Fantasy',15000.00,'dragon.jpg','dragon.glb',1,'Available');
