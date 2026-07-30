package com.civicearth.controller;

import com.civicearth.dto.CommentRequest;
import com.civicearth.model.Comment;
import com.civicearth.security.UserDetailsImpl;
import com.civicearth.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<Comment> createComment(@PathVariable String postId,
                                                 @Valid @RequestBody CommentRequest request,
                                                 @AuthenticationPrincipal UserDetailsImpl userDetails) {
        Comment comment = commentService.createComment(postId, request, userDetails.getId());
        return ResponseEntity.ok(comment);
    }

    @PutMapping("/comments/{commentId}")
    public ResponseEntity<Comment> editComment(@PathVariable String commentId,
                                               @Valid @RequestBody CommentRequest request,
                                               @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            Comment comment = commentService.editComment(commentId, request, userDetails.getId());
            return ResponseEntity.ok(comment);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable String commentId,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            commentService.deleteComment(commentId, userDetails.getId());
            return ResponseEntity.ok("Comment deleted successfully");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/comments/{commentId}/like")
    public ResponseEntity<Map<String, Boolean>> toggleLikeComment(@PathVariable String commentId,
                                                                  @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            boolean liked = commentService.toggleLikeComment(commentId, userDetails.getId());
            Map<String, Boolean> response = new HashMap<>();
            response.put("liked", liked);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/posts/{postId}/comments")
    public ResponseEntity<List<Comment>> getTopLevelComments(@PathVariable String postId) {
        return ResponseEntity.ok(commentService.getTopLevelComments(postId));
    }

    @GetMapping("/comments/{commentId}/replies")
    public ResponseEntity<List<Comment>> getReplies(@PathVariable String commentId) {
        return ResponseEntity.ok(commentService.getReplies(commentId));
    }
}
