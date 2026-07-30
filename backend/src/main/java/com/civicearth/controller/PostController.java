package com.civicearth.controller;

import com.civicearth.dto.PostRequest;
import com.civicearth.model.Post;
import com.civicearth.security.UserDetailsImpl;
import com.civicearth.service.PostService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    @Autowired
    private PostService postService;

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<Post> createPost(@Valid @RequestBody PostRequest request,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        Post post = postService.createPost(request, userDetails.getId());
        return ResponseEntity.ok(post);
    }

    @GetMapping
    public ResponseEntity<List<Post>> getAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(postService.getPostById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable String id,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            postService.deletePost(id, userDetails.getId());
            return ResponseEntity.ok("Post deleted successfully");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<Map<String, Boolean>> toggleLike(@PathVariable String id,
                                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean liked = postService.toggleLike(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("liked", liked);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/liked-state")
    public ResponseEntity<Map<String, Boolean>> getLikedState(@PathVariable String id,
                                                              @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean liked = postService.isPostLikedByUser(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("liked", liked);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/repost")
    public ResponseEntity<Map<String, Boolean>> toggleRepost(@PathVariable String id,
                                                             @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean reposted = postService.toggleRepost(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("reposted", reposted);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/reposted-state")
    public ResponseEntity<Map<String, Boolean>> getRepostedState(@PathVariable String id,
                                                                 @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean reposted = postService.isPostRepostedByUser(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("reposted", reposted);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<Map<String, Boolean>> toggleSave(@PathVariable String id,
                                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean saved = postService.toggleBookmark(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("saved", saved);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/saved-state")
    public ResponseEntity<Map<String, Boolean>> getSavedState(@PathVariable String id,
                                                              @AuthenticationPrincipal UserDetailsImpl userDetails) {
        boolean saved = postService.isPostBookmarkedByUser(id, userDetails.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("saved", saved);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/share")
    public ResponseEntity<?> registerShare(@PathVariable String id,
                                           @RequestParam(required = false) String platform,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        postService.registerShare(id, userDetails != null ? userDetails.getId() : "anonymous", platform);
        return ResponseEntity.ok("Share registered");
    }

    @GetMapping("/citizen/{citizenId}")
    public ResponseEntity<List<Post>> getPostsByCitizen(@PathVariable String citizenId) {
        return ResponseEntity.ok(postService.getPostsByCitizen(citizenId));
    }

    @GetMapping("/citizen/{citizenId}/reposted")
    public ResponseEntity<List<Post>> getRepostedPosts(@PathVariable String citizenId) {
        return ResponseEntity.ok(postService.getRepostedPosts(citizenId));
    }

    @GetMapping("/authority/{authorityId}")
    public ResponseEntity<List<Post>> getPostsByAuthority(@PathVariable String authorityId) {
        return ResponseEntity.ok(postService.getPostsByAuthority(authorityId));
    }

    @GetMapping("/saved")
    public ResponseEntity<List<Post>> getSavedPosts(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(postService.getSavedPosts(userDetails.getId()));
    }
}
