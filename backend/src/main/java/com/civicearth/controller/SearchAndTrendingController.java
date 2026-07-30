package com.civicearth.controller;

import com.civicearth.model.ComplaintStatus;
import com.civicearth.model.Post;
import com.civicearth.model.User;
import com.civicearth.model.UserRole;
import com.civicearth.repository.PostRepository;
import com.civicearth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class SearchAndTrendingController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam String query, @RequestParam(defaultValue = "all") String type) {
        Map<String, Object> results = new HashMap<>();

        if (type.equals("all") || type.equals("posts")) {
            List<Post> posts = postRepository.findAll().stream()
                    .filter(post -> post.getDescription().toLowerCase().contains(query.toLowerCase())
                            || post.getLocation().toLowerCase().contains(query.toLowerCase()))
                    .collect(Collectors.toList());
            results.put("posts", posts);
        }

        if (type.equals("all") || type.equals("users")) {
            List<User> citizens = userRepository.findByRole(UserRole.CITIZEN).stream()
                    .filter(u -> u.getName().toLowerCase().contains(query.toLowerCase())
                            || u.getUsername().toLowerCase().contains(query.toLowerCase()))
                    .collect(Collectors.toList());
            results.put("citizens", citizens);
        }

        if (type.equals("all") || type.equals("authorities")) {
            List<User> authorities = userRepository.findByRole(UserRole.AUTHORITY).stream()
                    .filter(u -> u.getName().toLowerCase().contains(query.toLowerCase())
                            || u.getPlaceName().toLowerCase().contains(query.toLowerCase()))
                    .collect(Collectors.toList());
            results.put("authorities", authorities);
        }

        return ResponseEntity.ok(results);
    }

    @GetMapping("/trending")
    public ResponseEntity<?> getTrending() {
        Map<String, Object> trending = new HashMap<>();

        // Suggested / Top Authorities
        List<User> topAuthorities = userRepository.findByRole(UserRole.AUTHORITY).stream()
                .limit(4)
                .collect(Collectors.toList());
        trending.put("suggestedAuthorities", topAuthorities);

        // Fetch all posts to calculate statistics dynamically
        List<Post> allPosts = postRepository.findAll();

        // 1. Dynamic Trending Hashtags
        Map<String, Integer> tagCounts = new HashMap<>();
        Pattern tagPattern = Pattern.compile("#\\w+");
        for (Post post : allPosts) {
            if (post.getDescription() != null) {
                Matcher matcher = tagPattern.matcher(post.getDescription());
                while (matcher.find()) {
                    String tag = matcher.group();
                    tagCounts.put(tag, tagCounts.getOrDefault(tag, 0) + 1);
                }
            }
        }
        
        List<String> trendingHashtags = tagCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Fallback defaults if no tags found in DB
        if (trendingHashtags.isEmpty()) {
            trendingHashtags = List.of("#PotholeAlert", "#WasteManagement", "#WaterScarcity", "#StreetLights", "#TrafficAlert");
        }
        trending.put("hashtags", trendingHashtags);

        // 2. Dynamic Trending Locations
        Map<String, Integer> locationCounts = new HashMap<>();
        for (Post post : allPosts) {
            if (post.getLocation() != null && !post.getLocation().trim().isEmpty()) {
                // Take the city or main sector name (split by comma if available to group nicely)
                String loc = post.getLocation();
                String[] parts = loc.split(",");
                String groupName = parts.length > 0 ? parts[0].trim() : loc.trim();
                locationCounts.put(groupName, locationCounts.getOrDefault(groupName, 0) + 1);
            }
        }

        List<String> trendingLocations = locationCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(4)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        if (trendingLocations.isEmpty()) {
            trendingLocations = List.of("Bandra West", "Shivajinagar", "Vashi Sector 17", "Ghodbunder Road");
        }
        trending.put("locations", trendingLocations);

        // 3. Recent Resolved Complaints
        List<Post> resolvedPosts = postRepository.findByStatus(ComplaintStatus.RESOLVED).stream()
                .sorted(Comparator.comparing(Post::getUpdatedAt).reversed())
                .limit(3)
                .collect(Collectors.toList());
        trending.put("resolvedCases", resolvedPosts);

        return ResponseEntity.ok(trending);
    }
}
