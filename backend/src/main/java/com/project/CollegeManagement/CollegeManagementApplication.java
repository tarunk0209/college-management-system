package com.project.CollegeManagement;

import com.project.CollegeManagement.service.IUserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CollegeManagementApplication {

	public static void main(String[] args) {
		SpringApplication.run(CollegeManagementApplication.class, args);
	}

	@Bean
	CommandLineRunner init(IUserService userService) {
		return args -> userService.insertAdminUser();
	}

}
