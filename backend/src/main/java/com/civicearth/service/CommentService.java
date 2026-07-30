package com.civicearth.service;

import com.civicearth.dto.CommentRequest;
import com.civicearth.model.Comment;
import com.civicearth.model.NotificationType;
import com.civicearth.model.Post;
import com.civicearth.model.User;
import com.civicearth.repository.CommentRepository;
import com.civicearth.repository.PostRepository;
import com.civicearth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    public Comment createComment(String postId, CommentRequest request, String userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Comment comment = Comment.builder()
                .postId(postId)
                .userId(userId)
                .username(user.getUsername())
                .userProfilePicture(user.getProfilePicture())
                .content(request.getContent())
                .parentId(request.getParentId()) // Supports nested replies
                .likes(new HashSet<>())
                .createdAt(Instant.now())
                .build();

        Comment savedComment = commentRepository.save(comment);

        // Update comment count on post
        post.setCommentsCount(post.getCommentsCount() + 1);
        postRepository.save(post);

        // Notify post owner
        if (request.getParentId() == null) {
            notificationService.createNotification(
                    post.getCitizenId(),
                    user.getId(),
                    user.getUsername(),
                    user.getProfilePicture(),
                    NotificationType.COMMENT,
                    post.getId(),
                    user.getUsername() + " commented on your complaint: \"" + request.getContent() + "\""
            );
        } else {
            // Notify parent comment author
            commentRepository.findById(request.getParentId()).ifPresent(parentComment -> {
                notificationService.createNotification(
                        parentComment.getUserId(),
                        user.getId(),
                        user.getUsername(),
                        user.getProfilePicture(),
                        NotificationType.COMMENT,
                        post.getId(),
                        user.getUsername() + " replied to your comment: \"" + request.getContent() + "\""
                );
            });
        }

        return savedComment;
    }

    public Comment editComment(String commentId, CommentRequest request, String userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("You are not authorized to edit this comment");
        }

        comment.setContent(request.getContent());
        return commentRepository.save(comment);
    }

    public void deleteComment(String commentId, String userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        if (!comment.getUserId().equals(userId)) {
            throw new IllegalStateException("You are not authorized to delete this comment");
        }

        // Decrement comment count on post
        postRepository.findById(comment.getPostId()).ifPresent(post -> {
            post.setCommentsCount(Math.max(0, post.getCommentsCount() - 1));
            postRepository.save(post);
        });

        commentRepository.delete(comment);
    }

    public boolean toggleLikeComment(String commentId, String userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found"));

        boolean liked;
        if (comment.getLikes().contains(userId)) {
            comment.getLikes().remove(userId);
            liked = false;
        } else {
            comment.getLikes().add(userId);
            liked = true;
        }

        commentRepository.save(comment);
        return liked;
    }

    public List<Comment> getTopLevelComments(String postId) {
        return commentRepository.findByPostIdAndParentIdIsNullOrderByCreatedAtAsc(postId);
    }

    public List<Comment> getReplies(String commentId) {
        return commentRepository.findByParentIdOrderByCreatedAtAsc(commentId);
    }
}
