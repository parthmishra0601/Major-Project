package com.agrigraph.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        // Hardcoded admin validation matching Next.js prompt
        if ("admin@agrigraph.com".equals(request.getEmail()) && "password".equals(request.getPassword())) {
            
            // In a real app, generate proper JWT via jjwt library
            String token = "agrigraph_jwt_" + UUID.randomUUID().toString();
            
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("message", "Login successful");
            response.put("role", "ADMIN");
            
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body("{\"error\": \"Invalid email or password\"}");
        }
    }
}

// Simple Request DTO
class LoginRequest {
    private String email;
    private String password;

    // Getters and Setters
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
