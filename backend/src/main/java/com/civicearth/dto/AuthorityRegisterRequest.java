package com.civicearth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AuthorityRegisterRequest {
    @NotBlank
    @Size(min = 2, max = 100)
    private String authorityName;

    @NotBlank
    @Size(min = 3, max = 20)
    private String username;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 6)
    private String password;

    @NotBlank
    private String placeName; // e.g. "Municipal Zone 4", "District Collectorate"

    private String profilePicture;
}
