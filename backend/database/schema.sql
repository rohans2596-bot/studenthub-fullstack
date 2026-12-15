-- StudentHub MySQL Database Schema
-- Database: studenthub_db

CREATE DATABASE IF NOT EXISTS studenthub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE studenthub_db;

CREATE TABLE IF NOT EXISTS students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id VARCHAR(30) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  date_of_birth DATE NULL,
  gender VARCHAR(20) NULL,
  course VARCHAR(100) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  enrollment_date DATE NOT NULL,
  address TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_students_student_id UNIQUE (student_id),
  CONSTRAINT uq_students_email UNIQUE (email),

  INDEX idx_students_full_name (full_name),
  INDEX idx_students_course (course),
  INDEX idx_students_academic_year (academic_year),
  INDEX idx_students_semester (semester),
  INDEX idx_students_enrollment_date (enrollment_date),
  INDEX idx_students_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
