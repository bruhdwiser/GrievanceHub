# 🚀 PHASE 3 - INSTALLATION GUIDE

## 📦 YOU HAVE 15 FILES TO INSTALL

### ✅ What These Files Do:
- **DTOs** (6 files) = Clean data formats for API requests/responses
- **Services** (4 files) = Business logic (login, create grievances, etc.)
- **Controllers** (4 files) = REST API endpoints
- **Config** (1 file) = Allow frontend to connect

---

## 📁 STEP 1: CREATE PACKAGES

In your project `src/main/java/com/college/grievance/`, create these folders:

**Right-click on `grievance` → New → Package:**

1. `com.college.grievance.dto`
2. `com.college.grievance.service`
3. `com.college.grievance.controller`
4. `com.college.grievance.config`

---

## 📥 STEP 2: COPY FILES TO CORRECT PACKAGES

### Copy DTOs (6 files) into `dto` package:
1. LoginRequest.java
2. LoginResponse.java
3. GrievanceRequest.java
4. GrievanceResponse.java
5. StatusUpdateRequest.java
6. FeedbackRequest.java

**Location:** `src/main/java/com/college/grievance/dto/`

---

### Copy Services (4 files) into `service` package:
1. UserService.java
2. CategoryService.java
3. GrievanceService.java
4. FeedbackService.java

**Location:** `src/main/java/com/college/grievance/service/`

---

### Copy Controllers (4 files) into `controller` package:
1. AuthController.java
2. CategoryController.java
3. GrievanceController.java
4. FeedbackController.java

**Location:** `src/main/java/com/college/grievance/controller/`

---

### Copy Config (1 file) into `config` package:
1. CorsConfig.java

**Location:** `src/main/java/com/college/grievance/config/`

---

## ▶️ STEP 3: RUN THE APPLICATION

**Option 1: From IDE**
- Click the green ▶️ button on `GrievanceApplication.java`

**Option 2: From Terminal**
```bash
mvn spring-boot:run
```

---

## ✅ STEP 4: TEST IT WORKS

Open browser and go to:
```
http://localhost:8080/api/categories
```

**You should see JSON like this:**
```json
[
  {
    "id": 1,
    "name": "Infrastructure",
    "description": "Building, classroom, lab issues"
  },
  ...
]
```

**If you see this → SUCCESS!** ✅

---

## 🎯 YOUR NEW APIs

After installation, you'll have:

### Authentication:
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Categories:
- `GET /api/categories` - Get all categories

### Grievances:
- `POST /api/grievances` - Create grievance
- `GET /api/grievances` - Get all grievances
- `GET /api/grievances/{id}` - Get by ID
- `GET /api/grievances/user/{userId}` - Get user's grievances
- `PUT /api/grievances/{id}/status` - Update status

### Feedback:
- `POST /api/feedback` - Submit feedback

---

## 🚨 IF YOU GET ERRORS

### "Cannot resolve symbol 'Valid'"
**Fix:** Your Validation dependency is in pom.xml (it should be!)

### "Package dto does not exist"
**Fix:** Make sure files are in correct packages

### App won't start
**Fix:** Check console for errors, make sure MySQL is running

---

## ✅ CHECKLIST

- [ ] Created 4 packages (dto, service, controller, config)
- [ ] Copied all 15 files to correct packages
- [ ] No red underlines in IDE
- [ ] Ran the application
- [ ] Tested http://localhost:8080/api/categories
- [ ] Saw JSON response

---

**DONE! You now have a complete REST API backend!** 🎉
