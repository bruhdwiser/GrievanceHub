


CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(20) NOT NULL UNIQUE
);


CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    full_name VARCHAR(100),
    role_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    department VARCHAR(100),
    college_id VARCHAR(50),
    phone_number VARCHAR(20),
    is_approved BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);


CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);


CREATE TABLE grievances (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category_id INT NOT NULL,
    user_id INT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    priority VARCHAR(20) DEFAULT 'MEDIUM',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);


CREATE TABLE status_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grievance_id INT NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    updated_by INT NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (grievance_id) REFERENCES grievances(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

CREATE TABLE feedback (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grievance_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    is_satisfied BOOLEAN,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (grievance_id) REFERENCES grievances(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);




INSERT INTO roles (name) VALUES
('STUDENT'),
('ADMIN'),
('FACULTY');

INSERT INTO users (username, password, email, full_name, role_id) VALUES
('student1', 'password123', 'student1@college.edu', 'John Doe', 1),
('student2', 'password123', 'student2@college.edu', 'Jane Smith', 1),
('admin1', 'password123', 'admin@college.edu', 'Admin User', 2),
('faculty1', 'password123', 'faculty@college.edu', 'Dr. Brown', 3);

INSERT INTO categories (name, description) VALUES
('Infrastructure', 'Building, classroom, lab issues'),
('Academic', 'Course, exam, faculty related'),
('Hostel', 'Accommodation issues'),
('Library', 'Library resources and facilities'),
('Transportation', 'Bus and transport related'),
('Other', 'Miscellaneous grievances');


INSERT INTO grievances (title, description, category_id, user_id, status, priority) VALUES
('Broken AC in Room 101', 'The air conditioner has been broken for 3 days. Room is very hot.', 1, 1, 'PENDING', 'HIGH'),
('Library closes too early', 'Library closes at 8 PM but we need more study time during exams.', 4, 2, 'PENDING', 'MEDIUM'),
('Bus timing issue', 'Morning bus is always 15 minutes late causing attendance problems.', 5, 1, 'IN_PROGRESS', 'HIGH');


INSERT INTO status_logs (grievance_id, old_status, new_status, updated_by, remarks)
VALUES (3, 'PENDING', 'IN_PROGRESS', 2, 'Assigned to maintenance team');


UPDATE users SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy' WHERE username = 'student1';
SELECT * FROM users;

SELECT * from users;

    -- Update all passwords to BCrypt hash of "password123"
UPDATE users
SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

SELECT username,password from users;

UPDATE users
SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

SELECT username, password, LENGTH(password) as password_length
FROM users;

select * from users;



