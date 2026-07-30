package com.civicearth.config;

import com.civicearth.model.*;
import com.civicearth.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Component
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private LikeRepository likeRepository;

    @Autowired
    private RetweetRepository retweetRepository;

    @Autowired
    private BookmarkRepository bookmarkRepository;

    @Autowired
    private AuthorityResponseRepository authorityResponseRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Admin
        if (!userRepository.existsByUsername("admin")) {
            log.info("Seeding system administrator account...");
            User admin = User.builder()
                    .name("System Administrator")
                    .username("admin")
                    .email("admin@civicearth.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(UserRole.ADMIN)
                    .placeName("System HQ")
                    .profilePicture("https://api.dicebear.com/7.x/bottts-neutral/svg?seed=admin")
                    .bio("CivicEarth Root System Administrator")
                    .verified(true)
                    .createdAt(Instant.now())
                    .build();
            userRepository.save(admin);
        }

        // 2. Seed 5 Authorities
        List<User> authorities = new ArrayList<>();
        String[][] authData = {
                {"Mumbai Municipal Corporation", "mumbai_mc", "mumbai_mc@civicearth.gov.in", "Mumbai Metro Zone"},
                {"Pune Municipal Corporation", "pune_mc", "pune_mc@civicearth.gov.in", "Pune District Zone"},
                {"Navi Mumbai Municipal Corporation", "navimumbai_mc", "navimumbai_mc@civicearth.gov.in", "Navi Mumbai Zone"},
                {"Thane Municipal Corporation", "thane_mc", "thane_mc@civicearth.gov.in", "Thane District Ward"},
                {"Nashik Municipal Corporation", "nashik_mc", "nashik_mc@civicearth.gov.in", "Nashik Municipal Ward"}
        };

        for (int i = 0; i < authData.length; i++) {
            String username = authData[i][1];
            if (!userRepository.existsByUsername(username)) {
                log.info("Seeding authority: " + authData[i][0]);
                User auth = User.builder()
                        .name(authData[i][0])
                        .username(username)
                        .email(authData[i][2])
                        .password(passwordEncoder.encode("password123"))
                        .role(UserRole.AUTHORITY)
                        .placeName(authData[i][3])
                        .profilePicture("https://api.dicebear.com/7.x/identicon/svg?seed=" + username)
                        .bio("Official verified municipal account for " + authData[i][3])
                        .verified(true) // Seeded ones are pre-verified
                        .createdAt(Instant.now())
                        .build();
                authorities.add(userRepository.save(auth));
            } else {
                authorities.add(userRepository.findByUsername(username).get());
            }
        }

        // 3. Seed Citizens
        List<User> citizens = new ArrayList<>();
        String[][] citizenData = {
                {"Rohit Sharma", "rohit", "rohit@gmail.com", "Mumbai"},
                {"Priya Patil", "priya", "priya@gmail.com", "Pune"},
                {"Amit Deshmukh", "amit", "amit@gmail.com", "Navi Mumbai"},
                {"Sneha Joshi", "sneha", "sneha@gmail.com", "Thane"},
                {"Vikram Shinde", "vikram", "vikram@gmail.com", "Nashik"}
        };

        for (int i = 0; i < citizenData.length; i++) {
            String username = citizenData[i][1];
            if (!userRepository.existsByUsername(username)) {
                log.info("Seeding citizen: " + citizenData[i][0]);
                User citizen = User.builder()
                        .name(citizenData[i][0])
                        .username(username)
                        .email(citizenData[i][2])
                        .password(passwordEncoder.encode("password123"))
                        .role(UserRole.CITIZEN)
                        .placeName(citizenData[i][3])
                        .aadhaarHash("hashed_aadhaar_stub_" + username)
                        .profilePicture("https://api.dicebear.com/7.x/bottts/svg?seed=" + username)
                        .bio("Citizen of " + citizenData[i][3] + ". Active civic reporter.")
                        .verified(false)
                        .createdAt(Instant.now())
                        .build();
                citizens.add(userRepository.save(citizen));
            } else {
                citizens.add(userRepository.findByUsername(username).get());
            }
        }

        // 4. Seed 10 Complaints Posts
        if (postRepository.count() == 0 && !citizens.isEmpty() && !authorities.isEmpty()) {
            log.info("Seeding 10 mock civic complaints...");

            String[] locations = {
                    "Linking Road, Bandra West, Mumbai",
                    "FC Road, Shivajinagar, Pune",
                    "Vashi Sector 17, Navi Mumbai",
                    "Ghodbunder Road, Thane",
                    "College Road, Nashik",
                    "Sion-Panvel Expressway, Mumbai",
                    "Kothrud Main Road, Pune",
                    "Teen Hath Naka, Thane",
                    "Panchavati Circle, Nashik",
                    "Nerul Sector 4, Navi Mumbai"
            };

            String[] descriptions = {
                    "Dangerous potholes emerged after last night's rainfall. Multiple vehicles damaged. #PotholeAlert",
                    "Garbage has not been collected from the corner bins for over four days. Piles overflowing. #WasteManagement",
                    "Major water pipeline leakage near the main market. Water wasting for past 12 hours. #WaterScarcity",
                    "Broken street lights have turned this entire lane dark and unsafe for pedestrians. #StreetLights",
                    "Illegal parking of private commercial tourist buses blocking two lanes of road traffic. #TrafficAlert",
                    "Traffic signals at this major junction are flashing yellow constantly, causing extreme bottlenecks. #TrafficAlert",
                    "Fallen tree trunk blocking the sidewalk and half of the left lane. Please clear immediately. #SidewalkSafety",
                    "Overflowing sewage line filling the street with smelly water. Severe health risk. #Sanitation",
                    "Road paving construction has been delayed for 3 months with no workers on-site. Extreme dust. #Infrastructure",
                    "Municipal public toilet is locked and completely neglected. Unhygienic conditions. #CleanCivic"
            };

            // Status distribution: PENDING, IN_PROGRESS, RESOLVED, REJECTED
            ComplaintStatus[] statuses = {
                    ComplaintStatus.IN_PROGRESS,
                    ComplaintStatus.PENDING,
                    ComplaintStatus.RESOLVED,
                    ComplaintStatus.PENDING,
                    ComplaintStatus.REJECTED,
                    ComplaintStatus.RESOLVED,
                    ComplaintStatus.IN_PROGRESS,
                    ComplaintStatus.RESOLVED,
                    ComplaintStatus.IN_PROGRESS,
                    ComplaintStatus.PENDING
            };

            // Associate Citizens & Authorities
            int[][] relations = {
                    {0, 0}, // Rohit -> Mumbai MC
                    {1, 1}, // Priya -> Pune MC
                    {2, 2}, // Amit -> Navi Mumbai MC
                    {3, 3}, // Sneha -> Thane MC
                    {4, 4}, // Vikram -> Nashik MC
                    {0, 0}, // Rohit -> Mumbai MC
                    {1, 1}, // Priya -> Pune MC
                    {3, 3}, // Sneha -> Thane MC
                    {4, 4}, // Vikram -> Nashik MC
                    {2, 2}  // Amit -> Navi Mumbai MC
            };

            List<String> mediaUrls = Arrays.asList(
                    "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=800",
                    "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=80&w=800",
                    "https://images.unsplash.com/photo-1584467541268-b040f83be3fd?q=80&w=800",
                    "https://images.unsplash.com/photo-1474487548417-781cb71495f3?q=80&w=800"
            );

            for (int i = 0; i < 10; i++) {
                User citizen = citizens.get(relations[i][0]);
                User authority = authorities.get(relations[i][1]);

                Post post = Post.builder()
                        .description(descriptions[i])
                        .mediaUrls(Collections.singletonList(mediaUrls.get(i % mediaUrls.size())))
                        .location(locations[i])
                        .citizenId(citizen.getId())
                        .citizenName(citizen.getName())
                        .citizenUsername(citizen.getUsername())
                        .citizenProfilePicture(citizen.getProfilePicture())
                        .authorityId(authority.getId())
                        .authorityName(authority.getName())
                        .authorityUsername(authority.getUsername())
                        .status(statuses[i])
                        .likesCount(i * 3 + 2)
                        .commentsCount(2)
                        .repostsCount(i)
                        .createdAt(Instant.now().minus(i * 2, ChronoUnit.DAYS))
                        .updatedAt(Instant.now().minus(i, ChronoUnit.DAYS))
                        .build();

                Post savedPost = postRepository.save(post);

                // Add likes
                for (int l = 0; l < citizen.getName().length() % 5 + 1; l++) {
                    User liker = citizens.get(l % citizens.size());
                    Like like = Like.builder()
                            .userId(liker.getId())
                            .postId(savedPost.getId())
                            .createdAt(Instant.now())
                            .build();
                    likeRepository.save(like);
                }

                // Add comments
                Comment comm1 = Comment.builder()
                        .postId(savedPost.getId())
                        .userId(citizen.getId())
                        .username(citizen.getUsername())
                        .userProfilePicture(citizen.getProfilePicture())
                        .content("This has been a issue here for several weeks! Thank you for raising it.")
                        .parentId(null)
                        .likes(new HashSet<>())
                        .createdAt(Instant.now().minus(1, ChronoUnit.DAYS))
                        .build();
                commentRepository.save(comm1);

                Comment comm2 = Comment.builder()
                        .postId(savedPost.getId())
                        .userId(citizens.get((relations[i][0] + 1) % citizens.size()).getId())
                        .username(citizens.get((relations[i][0] + 1) % citizens.size()).getUsername())
                        .userProfilePicture(citizens.get((relations[i][0] + 1) % citizens.size()).getProfilePicture())
                        .content("Completely agree. It makes commuting very dangerous.")
                        .parentId(comm1.getId())
                        .likes(new HashSet<>())
                        .createdAt(Instant.now())
                        .build();
                commentRepository.save(comm2);

                // Add Authority responses if not pending
                if (statuses[i] == ComplaintStatus.IN_PROGRESS) {
                    AuthorityResponse resp = AuthorityResponse.builder()
                            .postId(savedPost.getId())
                            .authorityId(authority.getId())
                            .authorityName(authority.getName())
                            .statusUpdate(ComplaintStatus.IN_PROGRESS)
                            .response("We have received this complaint. Our inspector has scheduled a site visit for tomorrow morning.")
                            .createdAt(Instant.now().minus(12, ChronoUnit.HOURS))
                            .build();
                    authorityResponseRepository.save(resp);
                } else if (statuses[i] == ComplaintStatus.RESOLVED) {
                    AuthorityResponse resp1 = AuthorityResponse.builder()
                            .postId(savedPost.getId())
                            .authorityId(authority.getId())
                            .authorityName(authority.getName())
                            .statusUpdate(ComplaintStatus.IN_PROGRESS)
                            .response("Work team deployed and materials delivered to site.")
                            .createdAt(Instant.now().minus(2, ChronoUnit.DAYS))
                            .build();
                    authorityResponseRepository.save(resp1);

                    AuthorityResponse resp2 = AuthorityResponse.builder()
                            .postId(savedPost.getId())
                            .authorityId(authority.getId())
                            .authorityName(authority.getName())
                            .statusUpdate(ComplaintStatus.RESOLVED)
                            .response("The issue has been completely fixed and inspected by ward officers. Closing ticket.")
                            .createdAt(Instant.now().minus(1, ChronoUnit.DAYS))
                            .build();
                    authorityResponseRepository.save(resp2);
                } else if (statuses[i] == ComplaintStatus.REJECTED) {
                    AuthorityResponse resp = AuthorityResponse.builder()
                            .postId(savedPost.getId())
                            .authorityId(authority.getId())
                            .authorityName(authority.getName())
                            .statusUpdate(ComplaintStatus.REJECTED)
                            .response("Rejected: This particular area is privately owned. The municipal body has issued notice to the housing society to execute repairs.")
                            .createdAt(Instant.now().minus(4, ChronoUnit.HOURS))
                            .build();
                    authorityResponseRepository.save(resp);
                }
            }
            log.info("Database seeding successfully completed!");
        }
    }
}
