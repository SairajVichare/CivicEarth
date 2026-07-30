package com.civicearth.repository;

import com.civicearth.model.Retweet;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RetweetRepository extends MongoRepository<Retweet, String> {
    Optional<Retweet> findByUserIdAndPostId(String userId, String postId);
    boolean existsByUserIdAndPostId(String userId, String postId);
    List<Retweet> findByUserIdOrderByCreatedAtDesc(String userId);
    long countByPostId(String postId);
}
