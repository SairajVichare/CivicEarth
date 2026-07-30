package com.civicearth.repository;

import com.civicearth.model.Comment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends MongoRepository<Comment, String> {
    List<Comment> findByPostId(String postId);
    List<Comment> findByPostIdAndParentIdIsNullOrderByCreatedAtAsc(String postId);
    List<Comment> findByParentIdOrderByCreatedAtAsc(String parentId);
    List<Comment> findByUserIdOrderByCreatedAtDesc(String userId);
}
