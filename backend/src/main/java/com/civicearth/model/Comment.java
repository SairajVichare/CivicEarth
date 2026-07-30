package com.civicearth.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "comments")
public class Comment {
    @Id
    private String id;

    private String postId;

    private String userId;

    private String username;

    private String userProfilePicture;

    private String content;

    // Supports nested comments (null for parent, value is parent comment's ID for replies)
    private String parentId;

    // Set of user IDs who liked this comment
    private Set<String> likes;

    private Instant createdAt;
}
