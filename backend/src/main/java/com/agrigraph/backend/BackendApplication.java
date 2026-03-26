package com.agrigraph.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
        System.out.println("=========================================");
        System.out.println("AgriGraph Spring Boot Backend Running!");
        System.out.println("Running on http://localhost:8080");
        System.out.println("=========================================");
    }
}
