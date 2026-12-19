package com.treeguard.config;

import com.treeguard.module1_auth.entity.Role;
import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(DatabaseInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {

        logger.info("Initializing TreeGuard Database...");

        
        // Create Admin account only if it does not already exist
        User admin = userRepository.findByUsername("admin").orElse(null);

        if (admin == null) {

            admin = new User(
                    "admin",
                    "admin@treeguard.org",
                    passwordEncoder.encode("admin123"),
                    "System Administrator",
                    "9876543210",
                    Role.ADMIN
            );

            userRepository.save(admin);

            logger.info("Default Admin created: admin / admin123");

        } else {

            logger.info("Admin account already exists.");

        }

        User caretaker = userRepository.findByUsername("caretaker1").orElse(null);
        if (caretaker == null) {
            caretaker = new User(
                    "caretaker1",
                    "caretaker1@treeguard.org",
                    passwordEncoder.encode("caretaker123"),
                    "Default Caretaker",
                    "9876543211",
                    Role.CARETAKER
            );
            userRepository.save(caretaker);
            logger.info("Default Caretaker created: caretaker1 / caretaker123");
        } else {
            logger.info("Caretaker account already exists.");
        }

        logger.info("TreeGuard database initialization completed.");
        logger.info("No demo trees, caretakers, assignments, or monitoring records were created.");
    }
}