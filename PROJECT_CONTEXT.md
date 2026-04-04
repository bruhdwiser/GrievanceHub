# GrievanceHub - Project Context & Feature Summary

GrievanceHub is a modern, role-based grievance management system designed for educational institutions. It features a robust Spring Boot backend and a unique, Minecraft-inspired React frontend.

## 🏗️ Technical Stack

- **Backend**: Java 17+, Spring Boot 3, Spring Security (JWT), Hibernate/JPA, H2/MySQL.
- **Frontend**: React, Vite, Vanilla CSS (Minecraft-themed UI).
- **Security**: Stateless JWT authentication with role-based access control (Student, Faculty, Admin).

---

## 🚀 Existing Features

### 1. Authentication & User Management
- **Role-Based Access**: Specialized views and permissions for Students, Faculty, and Admins.
- **JWT Security**: Secure, stateless session management.
- **Registration/Login**: Standard flow for students and faculty.
- **Data Seeding**: Automatic provisioning of default roles and an "administrator" account on startup.

### 2. Grievance Management
- **Manual Submission**: Students can submit grievances with a title, description, and category.
- **Anonymous Submission**: Students can submit issues without logging in, receiving a unique tracking token.
- **Grievance Tracking**: Public tracking interface allows users to check status using their token.
- **Status Workflow**: `PENDING` → `IN_PROGRESS` → `RESOLVED` → `CLOSED`.
- **Audit Logs**: Every status change is recorded in a history log with remarks.

### 3. Smart Routing & Escalation
- **Automatic Routing**: Grievances are automatically assigned to departments based on keywords and categories.
- **Priority Detection**: System analyzes content to assign priority levels (Low, Medium, High).
- **Escalation (SLA)**: Automatic escalation logic for grievances - notifications for overdue tasks.

### 4. Communication & Attachments
- **Faculty Comments**: Faculty can send messages directly to anonymous students through the system.
- **File Attachments**: Support for uploading and downloading documents related to a grievance.

### 5. Dashboards & Analytics
- **Student Dashboard**: Personal view for tracking their own submitted grievances.
- **Faculty Dashboard**: Central station to manage grievances assigned to their department/category.
- **Admin Dashboard**:
  - Global analytics (Total, Pending, Resolved counts).
  - Category-based breakdown.
  - View "De-anonymized" data for accountability.
  - Handle escalated issues.

---

## 🎨 Design Aesthetics
- **Minecraft Theme**: Pixelated fonts, blocky buttons, and textured cards.
- **Dynamic Design**: Interactive elements like `MinecraftButton` and `MinecraftCard` with a premium pixel-art feel.
- **Responsive Layout**: Fluid design for desktop and mobile use.

---

## 📁 Repository Structure

```text
GrievanceHub/
├── grievancehub/           # Spring Boot Backend
│   ├── src/main/java/      # Java Source Code
│   │   ├── config/         # Security & App Configuration
│   │   ├── controller/     # REST Endpoints
│   │   ├── dto/            # Data Transfer Objects
│   │   ├── model/          # Database Entities
│   │   ├── repository/     # Data Access Layer
│   │   └── service/        # Business Logic
│   └── src/main/resources/ # Properties & Templates
└── frontend/
    └── Grievencehub/       # React Frontend
```
