-- create_grievance_db.sql
-- Run as a MySQL administrative user (root) to create the database
-- and a dedicated user for the application.

-- 1) Create the database
CREATE DATABASE IF NOT EXISTS `grievance` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2) (Optional) Create an application user and grant privileges
-- Replace 'grievance_user' and 'strong_password_here' with your chosen values.
CREATE USER IF NOT EXISTS 'grievance_user'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON `grievance`.* TO 'grievance_user'@'localhost';

-- 3) Apply privileges
FLUSH PRIVILEGES;

-- Notes:
-- - The application currently uses `root` / `asdfghjkl` in
--   src/main/resources/application.properties. Either update the file
--   to use the created user, or run the application using the root credentials.
-- - The application's JPA setting `spring.jpa.hibernate.ddl.auto=update` will
--   create the necessary tables automatically on startup.
