package com.civicearth.service;

import com.civicearth.dto.PostRequest;
import com.civicearth.model.*;
import com.civicearth.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
public class PostService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LikeRepository likeRepository;

    @Autowired
    private RetweetRepository retweetRepository;

    @Autowired
    private BookmarkRepository bookmarkRepository;

    @Autowired
    private ShareRepository shareRepository;

    @Autowired
    private NotificationService notificationService;

    public Post createPost(PostRequest request, String citizenId) {
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new IllegalArgumentException("Citizen user not found"));

        User authority = userRepository.findById(request.getAuthorityId())
                .orElseThrow(() -> new IllegalArgumentException("Tagged authority not found"));

        if (authority.getRole() != UserRole.AUTHORITY) {
            throw new IllegalArgumentException("Tagged user is not an official Authority");
        }

        Post post = Post.builder()
                .description(request.getDescription())
                .mediaUrls(request.getMediaUrls())
                .location(request.getLocation())
                .citizenId(citizen.getId())
                .citizenName(citizen.getName())
                .citizenUsername(citizen.getUsername())
                .citizenProfilePicture(citizen.getProfilePicture())
                .authorityId(authority.getId())
                .authorityName(authority.getName())
                .authorityUsername(authority.getUsername())
                .status(ComplaintStatus.PENDING)
                .likesCount(0)
                .commentsCount(0)
                .repostsCount(0)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        Post savedPost = postRepository.save(post);

        // Notify the authority
        notificationService.createNotification(
                authority.getId(),
                citizen.getId(),
                citizen.getUsername(),
                citizen.getProfilePicture(),
                NotificationType.NEW_COMPLAINT,
                savedPost.getId(),
                citizen.getName() + " reported a civic complaint in your jurisdiction: \"" + request.getLocation() + "\""
        );

        return savedPost;
    }

    public List<Post> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    public Post getPostById(String id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with ID: " + id));
    }

    public void deletePost(String id, String userId) {
        Post post = getPostById(id);
        if (!post.getCitizenId().equals(userId)) {
            throw new IllegalStateException("You are not authorized to delete this complaint");
        }
        postRepository.delete(post);
    }

    public boolean toggleLike(String postId, String userId) {
        Post post = getPostById(postId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<Like> existingLike = likeRepository.findByUserIdAndPostId(userId, postId);
        boolean liked;

        if (existingLike.isPresent()) {
            likeRepository.delete(existingLike.get());
            post.setLikesCount(Math.max(0, post.getLikesCount() - 1));
            liked = false;
        } else {
            Like like = Like.builder()
                    .userId(userId)
                    .postId(postId)
                    .createdAt(Instant.now())
                    .build();
            likeRepository.save(like);
            post.setLikesCount(post.getLikesCount() + 1);
            liked = true;

            // Notify post author
            notificationService.createNotification(
                    post.getCitizenId(),
                    user.getId(),
                    user.getUsername(),
                    user.getProfilePicture(),
                    NotificationType.LIKE,
                    post.getId(),
                    user.getUsername() + " liked your post"
            );
        }

        postRepository.save(post);
        return liked;
    }

    public boolean isPostLikedByUser(String postId, String userId) {
        return likeRepository.existsByUserIdAndPostId(userId, postId);
    }

    public boolean toggleRepost(String postId, String userId) {
        Post post = getPostById(postId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<Retweet> existingRetweet = retweetRepository.findByUserIdAndPostId(userId, postId);
        boolean reposted;

        if (existingRetweet.isPresent()) {
            retweetRepository.delete(existingRetweet.get());
            post.setRepostsCount(Math.max(0, post.getRepostsCount() - 1));
            reposted = false;
        } else {
            Retweet retweet = Retweet.builder()
                    .userId(userId)
                    .postId(postId)
                    .createdAt(Instant.now())
                    .build();
            retweetRepository.save(retweet);
            post.setRepostsCount(post.getRepostsCount() + 1);
            reposted = true;

            // Notify post author
            notificationService.createNotification(
                    post.getCitizenId(),
                    user.getId(),
                    user.getUsername(),
                    user.getProfilePicture(),
                    NotificationType.REPOST,
                    post.getId(),
                    user.getUsername() + " reposted your complaint"
            );
        }

        postRepository.save(post);
        return reposted;
    }

    public boolean isPostRepostedByUser(String postId, String userId) {
        return retweetRepository.existsByUserIdAndPostId(userId, postId);
    }

    public boolean toggleBookmark(String postId, String userId) {
        Optional<Bookmark> existingBookmark = bookmarkRepository.findByUserIdAndPostId(userId, postId);
        boolean bookmarked;

        if (existingBookmark.isPresent()) {
            bookmarkRepository.delete(existingBookmark.get());
            bookmarked = false;
        } else {
            Bookmark bookmark = Bookmark.builder()
                    .userId(userId)
                    .postId(postId)
                    .createdAt(Instant.now())
                    .build();
            bookmarkRepository.save(bookmark);
            bookmarked = true;
        }
        return bookmarked;
    }

    public boolean isPostBookmarkedByUser(String postId, String userId) {
        return bookmarkRepository.existsByUserIdAndPostId(userId, postId);
    }

    public void registerShare(String postId, String userId, String platform) {
        Share share = Share.builder()
                .postId(postId)
                .userId(userId)
                .platform(platform != null ? platform : "copy_link")
                .createdAt(Instant.now())
                .build();
        shareRepository.save(share);
    }

    public List<Post> getPostsByCitizen(String citizenId) {
        return postRepository.findByCitizenId(citizenId);
    }

    public List<Post> getRepostedPosts(String userId) {
        List<Retweet> retweets = retweetRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return retweets.stream()
                .map(retweet -> postRepository.findById(retweet.getPostId()))
                .filter(Optional::isPresent)
                .map(Optional::get)
                .collect(java.util.stream.Collectors.toList());
    }

    public List<Post> getPostsByAuthority(String authorityId) {
        return postRepository.findByAuthorityId(authorityId);
    }

    public List<Post> getSavedPosts(String userId) {
        List<Bookmark> bookmarks = bookmarkRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return bookmarks.stream()
                .map(bookmark -> postRepository.findById(bookmark.getPostId()))
                .filter(Optional::isPresent)
                .map(Optional::get)
                .collect(java.util.stream.Collectors.toList());
    }
}
