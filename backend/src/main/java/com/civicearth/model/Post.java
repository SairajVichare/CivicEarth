package com.civicearth.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "posts")
public class Post {
    @Id
    private String id;

    private String description;

    private List<String> mediaUrls;

    private String location;

    // Reporter (Citizen) Details
    private String citizenId;
    private String citizenName;
    private String citizenUsername;
    private String citizenProfilePicture;

    // Assigned Authority Details
    private String authorityId;
    private String authorityName;
    private String authorityUsername;

    // Complaint status (only authority can change)
    private ComplaintStatus status;

    private int likesCount;
    private int commentsCount;
    private int repostsCount;

    private Instant createdAt;
    private Instant updatedAt;
}
