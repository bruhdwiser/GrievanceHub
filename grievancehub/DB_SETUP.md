Database setup for the Grievance Management System

This project expects a MySQL database named `grievance` by default.

1) Create the database using the included SQL script

Run the following from a shell where `mysql` CLI is available (replace path if needed):

PowerShell
```powershell
mysql -u root -p < grievancehub\scripts\create_grievance_db.sql
```

Or run the statements interactively:

```sql
-- inside mysql client
SOURCE grievancehub/scripts/create_grievance_db.sql;
```

2) Update application credentials (optional)

If you created a dedicated user (example `grievance_user`), update `src/main/resources/application.properties` to use that user and password. Example changes:

spring.datasource.username=grievance_user
spring.datasource.password=strong_password_here

3) Quick Docker alternative (starts MySQL container with database pre-created)

PowerShell
```powershell
# starts MySQL 8 container, root password set and 'grievance' DB created
docker run --name mysql-grievance -e MYSQL_ROOT_PASSWORD=asdfghjkl -e MYSQL_DATABASE=grievance -p 3306:3306 -d mysql:8.0
```

After container start, application can connect to `jdbc:mysql://localhost:3306/grievance`.

4) Dev profile (use H2) and Notes
- To run the application in a lightweight H2-backed development mode, use the `dev` profile. I added `src/main/resources/application-dev.properties` which configures an in-memory H2 database.

Run with Maven (dev profile):
```powershell
mvn -Dspring-boot.run.profiles=dev -DskipTests=true spring-boot:run
```

Or run the packaged JAR:
```powershell
java -jar -Dspring.profiles.active=dev target\your-app.jar
```

- The test suite uses an in-memory H2 DB (see `src/test/resources/application.properties`) so `mvn test` does not require local MySQL.
- For production, use a non-root user and secure passwords.
