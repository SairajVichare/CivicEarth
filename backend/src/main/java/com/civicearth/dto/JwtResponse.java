package com.civicearth.dto;

import com.civicearth.model.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class JwtResponse {
    private String token;
    private String id;
    private String username;
    private String email;
    private UserRole role;
    private String name;
    private String placeName;
    private String profilePicture;
    private boolean verified;
}
