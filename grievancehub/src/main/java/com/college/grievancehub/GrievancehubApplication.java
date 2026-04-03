package com.college.grievancehub;

import com.college.grievancehub.model.role;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.role_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.List;

@SpringBootApplication
@EnableScheduling
public class GrievancehubApplication {

	public static void main(String[] args) {
		SpringApplication.run(GrievancehubApplication.class, args);
	}

	@Bean
	public CommandLineRunner testDatabase(role_repo roleRepository,
										  user_repo userRepository) {
		return args -> {
			System.out.println("=================================");
			System.out.println("TESTING DATABASE CONNECTION...");
			System.out.println("=================================");

			// Test 1: Fetch all roles
			List<role> roles = roleRepository.findAll();
			System.out.println("✅ Roles found: " + roles.size());
			roles.forEach(role -> System.out.println("   - " + role.getName()));

			// Test 2: Fetch all users
			List<user> users = userRepository.findAll();
			System.out.println("✅ Users found: " + users.size());
			users.forEach(user -> System.out.println("   - " + user.getFullName() + " (" + user.getRole() .getName() + ")"));

			System.out.println("=================================");
			System.out.println("✅ DATABASE CONNECTION SUCCESSFUL!");
			System.out.println("✅ SLA Escalation scheduler ENABLED");
			System.out.println("=================================");
		};
	}
}