-- PSSMS Database Schema
DROP DATABASE IF EXISTS pssms_db;
CREATE DATABASE pssms_db;
USE pssms_db;

CREATE TABLE Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ParkingSlot (
  slot_number VARCHAR(20) PRIMARY KEY,
  slot_status ENUM('Available','Occupied') DEFAULT 'Available'
);

CREATE TABLE Car (
  plate_number VARCHAR(20) PRIMARY KEY,
  driver_name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(20) NOT NULL
);

CREATE TABLE ParkingRecord (
  record_id INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(20) NOT NULL,
  slot_number VARCHAR(20) NOT NULL,
  entry_time DATETIME NOT NULL,
  exit_time DATETIME NULL,
  duration_hours DECIMAL(6,2) DEFAULT 0,
  FOREIGN KEY (plate_number) REFERENCES Car(plate_number) ON DELETE CASCADE,
  FOREIGN KEY (slot_number) REFERENCES ParkingSlot(slot_number) ON DELETE CASCADE
);

CREATE TABLE Payment (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  record_id INT NOT NULL,
  amount_paid DECIMAL(10,2) NOT NULL,
  payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (record_id) REFERENCES ParkingRecord(record_id) ON DELETE CASCADE
);

-- Default admin user (password = Admin@123, bcrypt hash)
INSERT INTO Users (username, password) VALUES
('admin', '$2a$10$cLUzdM.rX5NKH1CTKjHcKueumDlVqo7SWWwcI3tc5aikdmh2Y.soS');

-- Sample slots
INSERT INTO ParkingSlot (slot_number, slot_status) VALUES
('A01','Available'),('A02','Available'),('A03','Available'),
('B01','Available'),('B02','Available'),('B03','Available');
