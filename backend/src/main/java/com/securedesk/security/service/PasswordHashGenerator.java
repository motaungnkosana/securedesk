package com.securedesk.security.service;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class PasswordHashGenerator implements CommandLineRunner {

    private final PasswordService passwordService;

    public PasswordHashGenerator(PasswordService passwordService) {
        this.passwordService = passwordService;
    }

    @Override
    public void run(String... args) {

        String password = "Creator01";

        String hash = passwordService.hashPassword(password);

        System.out.println("ADMIN PASSWORD HASH:");
        System.out.println(hash);
    }
}