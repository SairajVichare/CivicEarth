package com.civicearth.repository;

import com.civicearth.model.AuthorityResponse;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuthorityResponseRepository extends MongoRepository<AuthorityResponse, String> {
    List<AuthorityResponse> findByPostIdOrderByCreatedAtAsc(String postId);
    List<AuthorityResponse> findByAuthorityIdOrderByCreatedAtDesc(String authorityId);
}
