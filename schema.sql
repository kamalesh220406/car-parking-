-- Create database if not exists
CREATE DATABASE IF NOT EXISTS parking_db;
USE parking_db;

-- Table 1: parking_slots
CREATE TABLE IF NOT EXISTS parking_slots (
    id INT PRIMARY KEY AUTO_INCREMENT,
    slot_number VARCHAR(10) NOT NULL UNIQUE,
    status ENUM('free', 'occupied') DEFAULT 'free'
);

-- Table 2: parking_records
CREATE TABLE IF NOT EXISTS parking_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    vehicle_number VARCHAR(20) NOT NULL,
    driver_name VARCHAR(100),
    slot_id INT NOT NULL,
    entry_time DATETIME NOT NULL,
    exit_time DATETIME NULL,
    fee DECIMAL(10, 2) NULL,
    status ENUM('parked', 'exited') NOT NULL DEFAULT 'parked',
    FOREIGN KEY (slot_id) REFERENCES parking_slots(id) ON DELETE CASCADE
);
