package com.civicearth.repository;

import com.civicearth.model.Share;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShareRepository extends MongoRepository<Share, String> {
    List<Share> findByPostIdOrderByCreatedAtDesc(String postId);
    long countByPostId(String postId);
}
