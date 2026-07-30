package com.civicearth.controller;

import com.civicearth.dto.AuthorityRegisterRequest;
import com.civicearth.dto.CitizenRegisterRequest;
import com.civicearth.dto.JwtResponse;
import com.civicearth.dto.LoginRequest;
import com.civicearth.model.User;
import com.civicearth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register/citizen")
    public ResponseEntity<?> registerCitizen(@Valid @RequestBody CitizenRegisterRequest citizenRequest) {
        try {
            User citizen = authService.registerCitizen(citizenRequest);
            return ResponseEntity.ok("Citizen registered successfully with ID: " + citizen.getId());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/register/authority")
    public ResponseEntity<?> registerAuthority(@Valid @RequestBody AuthorityRegisterRequest authorityRequest) {
        try {
            User authority = authService.registerAuthority(authorityRequest);
            return ResponseEntity.ok("Authority profile submitted successfully. Status: PENDING VERIFICATION. ID: " + authority.getId());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            JwtResponse jwtResponse = authService.authenticateUser(loginRequest);
            return ResponseEntity.ok(jwtResponse);
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Authentication failed: Invalid username or password");
        }
    }
}
