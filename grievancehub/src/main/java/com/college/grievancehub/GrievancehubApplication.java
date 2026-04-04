package com.college.grievancehub;

import com.college.grievancehub.model.role;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.role_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Optional;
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
	public CommandLineRunner seedDatabase(role_repo roleRepository,
			user_repo userRepository,
			PasswordEncoder passwordEncoder) {
		return args -> {
			System.out.println("================================");
			System.out.println("🌱 SEEDING DATABASE...");
			System.out.println("================================");

			// 1. Ensure Roles exist
			String[] rolesNeeded = { "STUDENT", "ADMIN", "FACULTY" };
			for (String roleName : rolesNeeded) {
				if (roleRepository.findByName(roleName).isEmpty()) {
					role r = new role();
					r.setName(roleName);
					roleRepository.save(r);
					System.out.println("✅ Created missing role: " + roleName);
				}
			}

			// 2. Seed Administrator
			Optional<user> adminOpt = userRepository.findByUsername("administrator");
			if (adminOpt.isEmpty()) {
				role adminRole = roleRepository.findByName("ADMIN").get();
				user admin = new user();
				admin.setUsername("administrator");
				admin.setPassword(passwordEncoder.encode("Abc@1234"));
				admin.setEmail("admin@grievancehub.com");
				admin.setFullName("System Administrator");
				admin.setRole(adminRole);
				admin.setIsApproved(true);
				userRepository.save(admin);
				System.out.println("✅ Created default administrator: administrator / Abc@1234");
			} else {
				// Update password just in case user requested specific one
				user admin = adminOpt.get();
				admin.setPassword(passwordEncoder.encode("Abc@1234"));
				admin.setIsApproved(true);
				userRepository.save(admin);
				System.out.println("✅ Updated administrator password to: Abc@1234");
			}

			System.out.println("================================");
			System.out.println("✅ DATABASE SEEDING COMPLETED!");
			System.out.println("================================");
		};
	}
}