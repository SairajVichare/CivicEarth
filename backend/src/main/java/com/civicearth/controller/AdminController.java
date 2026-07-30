package com.civicearth.controller;

import com.civicearth.model.User;
import com.civicearth.model.UserRole;
import com.civicearth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @PutMapping("/authorities/{id}/verify")
    public ResponseEntity<?> verifyAuthority(@PathVariable String id) {
        User authority = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Authority profile not found with ID: " + id));

        if (authority.getRole() != UserRole.AUTHORITY) {
            return ResponseEntity.badRequest().body("User is not an authority profile");
        }

        authority.setVerified(true);
        userRepository.save(authority);
        return ResponseEntity.ok("Authority profile successfully verified.");
    }

    @PutMapping("/authorities/{id}/unverify")
    public ResponseEntity<?> unverifyAuthority(@PathVariable String id) {
        User authority = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Authority profile not found with ID: " + id));

        if (authority.getRole() != UserRole.AUTHORITY) {
            return ResponseEntity.badRequest().body("User is not an authority profile");
        }

        authority.setVerified(false);
        userRepository.save(authority);
        return ResponseEntity.ok("Authority profile verification revoked.");
    }

    @GetMapping("/authorities/pending")
    public ResponseEntity<List<User>> getPendingAuthorities() {
        List<User> pending = userRepository.findByRole(UserRole.AUTHORITY).stream()
                .filter(user -> !user.isVerified())
                .collect(Collectors.toList());
        return ResponseEntity.ok(pending);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }
}
