package com.civicearth.service;

import com.civicearth.dto.AuthorityResponseRequest;
import com.civicearth.model.*;
import com.civicearth.repository.AuthorityResponseRepository;
import com.civicearth.repository.PostRepository;
import com.civicearth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AuthorityService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthorityResponseRepository authorityResponseRepository;

    @Autowired
    private NotificationService notificationService;

    public AuthorityResponse addOfficialResponse(String postId, AuthorityResponseRequest request, String authorityId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        User authority = userRepository.findById(authorityId)
                .orElseThrow(() -> new IllegalArgumentException("Authority user not found"));

        if (authority.getRole() != UserRole.AUTHORITY) {
            throw new IllegalStateException("Only official authorities can issue responses");
        }

        if (!post.getAuthorityId().equals(authorityId)) {
            throw new IllegalStateException("This complaint is not assigned to your jurisdiction");
        }

        // Create official update log
        AuthorityResponse response = AuthorityResponse.builder()
                .postId(postId)
                .authorityId(authorityId)
                .authorityName(authority.getName())
                .statusUpdate(request.getStatusUpdate())
                .response(request.getResponse())
                .mediaUrls(request.getMediaUrls())
                .documentUrls(request.getDocumentUrls())
                .createdAt(Instant.now())
                .build();

        AuthorityResponse savedResponse = authorityResponseRepository.save(response);

        // Update post overall status
        post.setStatus(request.getStatusUpdate());
        post.setUpdatedAt(Instant.now());
        postRepository.save(post);

        // Notify reporter citizen
        notificationService.createNotification(
                post.getCitizenId(),
                authority.getId(),
                authority.getUsername(),
                authority.getProfilePicture(),
                NotificationType.AUTHORITY_RESPONSE,
                post.getId(),
                "Authority \"" + authority.getName() + "\" posted an official update: \"" + request.getResponse() + "\""
        );

        // Also create a separate status update notification
        notificationService.createNotification(
                post.getCitizenId(),
                authority.getId(),
                authority.getUsername(),
                authority.getProfilePicture(),
                NotificationType.STATUS_UPDATE,
                post.getId(),
                "Your complaint status has been updated to: " + request.getStatusUpdate()
        );

        return savedResponse;
    }

    public List<AuthorityResponse> getResponsesByPost(String postId) {
        return authorityResponseRepository.findByPostIdOrderByCreatedAtAsc(postId);
    }

    public Map<String, Object> getAuthorityDashboardMetrics(String authorityId) {
        long totalReported = postRepository.countByAuthorityId(authorityId);
        long pending = postRepository.countByAuthorityIdAndStatus(authorityId, ComplaintStatus.PENDING);
        long inProgress = postRepository.countByAuthorityIdAndStatus(authorityId, ComplaintStatus.IN_PROGRESS);
        long resolved = postRepository.countByAuthorityIdAndStatus(authorityId, ComplaintStatus.RESOLVED);
        long rejected = postRepository.countByAuthorityIdAndStatus(authorityId, ComplaintStatus.REJECTED);

        double resolutionRate = 0.0;
        if (totalReported > 0) {
            resolutionRate = ((double) (resolved) / totalReported) * 100.0;
        }

        // Calculate dynamic average response time
        List<Post> posts = postRepository.findByAuthorityId(authorityId);
        long respondedCount = 0;
        long totalHours = 0;

        for (Post p : posts) {
            List<AuthorityResponse> responses = authorityResponseRepository.findByPostIdOrderByCreatedAtAsc(p.getId());
            if (!responses.isEmpty()) {
                respondedCount++;
                long hours = java.time.Duration.between(p.getCreatedAt(), responses.get(0).getCreatedAt()).toHours();
                totalHours += Math.max(0, hours);
            }
        }

        String averageResponseTime = "--";
        if (respondedCount > 0) {
            double avgHours = (double) totalHours / respondedCount;
            if (avgHours < 24) {
                averageResponseTime = String.format("%.1f hours", avgHours);
            } else {
                averageResponseTime = String.format("%.1f days", avgHours / 24.0);
            }
        } else if (totalReported > 0) {
            averageResponseTime = "Pending response";
        }

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("casesReported", totalReported);
        metrics.put("casesPending", pending);
        metrics.put("casesInProgress", inProgress);
        metrics.put("casesResolved", resolved);
        metrics.put("casesRejected", rejected);
        metrics.put("resolutionRate", Math.round(resolutionRate * 10.0) / 10.0);
        metrics.put("averageResponseTime", averageResponseTime);

        return metrics;
    }
}
