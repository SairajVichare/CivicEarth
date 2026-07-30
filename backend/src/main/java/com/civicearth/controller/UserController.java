package com.civicearth.controller;

import com.civicearth.model.*;
import com.civicearth.repository.*;
import com.civicearth.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private LikeRepository likeRepository;

    @Autowired
    private RetweetRepository retweetRepository;

    @Autowired
    private CommentRepository commentRepository;

    @GetMapping("/profile/{username}")
    public ResponseEntity<?> getUserProfile(@PathVariable String username) {
        User user = userRepository.findByUsername(username)
                .orElseGet(() -> userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found with username or ID: " + username)));

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("placeName", user.getPlaceName());
        response.put("profilePicture", user.getProfilePicture());
        response.put("bio", user.getBio());
        response.put("verified", user.isVerified());
        response.put("createdAt", user.getCreatedAt());

        // Compute statistics depending on roles
        if (user.getRole() == UserRole.CITIZEN) {
            long postsCount = postRepository.findByCitizenId(user.getId()).size();
            long retweetsCount = retweetRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size();
            long likesCount = likeRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size();
            long commentsCount = commentRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size();

            Map<String, Long> stats = new HashMap<>();
            stats.put("posts", postsCount);
            stats.put("retweets", retweetsCount);
            stats.put("likes", likesCount);
            stats.put("comments", commentsCount);
            response.put("stats", stats);
        } else {
            // Authority stats
            long casesReported = postRepository.countByAuthorityId(user.getId());
            long casesPending = postRepository.countByAuthorityIdAndStatus(user.getId(), ComplaintStatus.PENDING);
            long casesInProgress = postRepository.countByAuthorityIdAndStatus(user.getId(), ComplaintStatus.IN_PROGRESS);
            long casesResolved = postRepository.countByAuthorityIdAndStatus(user.getId(), ComplaintStatus.RESOLVED);
            long casesRejected = postRepository.countByAuthorityIdAndStatus(user.getId(), ComplaintStatus.REJECTED);

            double resolutionRate = 0.0;
            if (casesReported > 0) {
                resolutionRate = ((double) casesResolved / casesReported) * 100.0;
            }

            Map<String, Object> stats = new HashMap<>();
            stats.put("casesReported", casesReported);
            stats.put("casesPending", casesPending);
            stats.put("casesInProgress", casesInProgress);
            stats.put("casesResolved", casesResolved);
            stats.put("casesRejected", casesRejected);
            stats.put("resolutionRate", Math.round(resolutionRate * 10.0) / 10.0);
            stats.put("averageResponseTime", "1.8 days");
            response.put("stats", stats);
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (request.containsKey("bio")) {
            user.setBio(request.get("bio"));
        }
        if (request.containsKey("profilePicture")) {
            user.setProfilePicture(request.get("profilePicture"));
        }
        if (request.containsKey("name")) {
            user.setName(request.get("name"));
        }

        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    @GetMapping("/authorities")
    public ResponseEntity<List<User>> getAllAuthorities() {
        List<User> authorities = userRepository.findByRole(UserRole.AUTHORITY);
        return ResponseEntity.ok(authorities);
    }
}
