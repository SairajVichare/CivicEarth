package com.civicearth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CommentRequest {
    @NotBlank
    private String content;

    private String parentId; // If nested reply, contains parent comment's ID
}
