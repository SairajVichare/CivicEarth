package com.civicearth.service;

import com.civicearth.dto.AuthorityRegisterRequest;
import com.civicearth.dto.CitizenRegisterRequest;
import com.civicearth.dto.JwtResponse;
import com.civicearth.dto.LoginRequest;
import com.civicearth.model.User;
import com.civicearth.model.UserRole;
import com.civicearth.repository.UserRepository;
import com.civicearth.security.JwtTokenProvider;
import com.civicearth.security.UserDetailsImpl;
import com.civicearth.util.AadhaarHasher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    public User registerCitizen(CitizenRegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already in use");
        }

        String hashedAadhaar = AadhaarHasher.hash(request.getAadhaarNumber());
        if (userRepository.existsByAadhaarHash(hashedAadhaar)) {
            throw new IllegalArgumentException("Aadhaar number is already registered");
        }

        User citizen = User.builder()
                .name(request.getName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.CITIZEN)
                .aadhaarHash(hashedAadhaar)
                .placeName(request.getCity()) // Map citizen's city
                .profilePicture(request.getProfilePicture() != null ? request.getProfilePicture() : getDefaultProfilePic(request.getUsername()))
                .bio("Citizen of " + request.getCity())
                .verified(false)
                .createdAt(Instant.now())
                .build();

        return userRepository.save(citizen);
    }

    public User registerAuthority(AuthorityRegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already in use");
        }

        User authority = User.builder()
                .name(request.getAuthorityName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.AUTHORITY)
                .placeName(request.getPlaceName())
                .profilePicture(request.getProfilePicture() != null ? request.getProfilePicture() : getDefaultAuthorityPic(request.getUsername()))
                .bio("Official Authority representing " + request.getPlaceName())
                .verified(false) // Verified badge remains pending until admin verification
                .createdAt(Instant.now())
                .build();

        return userRepository.save(authority);
    }

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtTokenProvider.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return JwtResponse.builder()
                .token(jwt)
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .name(user.getName())
                .placeName(user.getPlaceName())
                .profilePicture(user.getProfilePicture())
                .verified(user.isVerified())
                .build();
    }

    private String getDefaultProfilePic(String username) {
        return "https://api.dicebear.com/7.x/bottts/svg?seed=" + username;
    }

    private String getDefaultAuthorityPic(String username) {
        return "https://api.dicebear.com/7.x/identicon/svg?seed=" + username;
    }
}
