package com.civicearth.repository;

import com.civicearth.model.ComplaintStatus;
import com.civicearth.model.Post;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends MongoRepository<Post, String> {
    List<Post> findAllByOrderByCreatedAtDesc();
    List<Post> findByCitizenId(String citizenId);
    List<Post> findByAuthorityId(String authorityId);
    List<Post> findByStatus(ComplaintStatus status);
    List<Post> findByLocationContainingIgnoreCase(String location);
    List<Post> findByDescriptionContainingIgnoreCase(String description);
    long countByAuthorityId(String authorityId);
    long countByAuthorityIdAndStatus(String authorityId, ComplaintStatus status);
}
