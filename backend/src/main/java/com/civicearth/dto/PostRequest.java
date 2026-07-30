package com.civicearth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class PostRequest {
    @NotBlank
    private String description;

    private List<String> mediaUrls;

    @NotBlank
    private String location;

    @NotBlank
    private String authorityId; // Tagged authority ID
}
