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
@Document(collection = "authority_responses")
public class AuthorityResponse {
    @Id
    private String id;

    private String postId;

    private String authorityId;

    private String authorityName;

    // What state is updated to (e.g. IN_PROGRESS, RESOLVED, REJECTED)
    private ComplaintStatus statusUpdate;

    private String response;

    private List<String> mediaUrls;

    private List<String> documentUrls;

    private Instant createdAt;
}
