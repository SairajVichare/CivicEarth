package com.civicearth.controller;

import com.civicearth.dto.AuthorityResponseRequest;
import com.civicearth.model.AuthorityResponse;
import com.civicearth.security.UserDetailsImpl;
import com.civicearth.service.AuthorityService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthorityController {

    @Autowired
    private AuthorityService authorityService;

    @PostMapping("/posts/{postId}/responses")
    @PreAuthorize("hasRole('AUTHORITY')")
    public ResponseEntity<?> addOfficialResponse(@PathVariable String postId,
                                                 @Valid @RequestBody AuthorityResponseRequest request,
                                                 @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            AuthorityResponse response = authorityService.addOfficialResponse(postId, request, userDetails.getId());
            return ResponseEntity.ok(response);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/posts/{postId}/responses")
    public ResponseEntity<List<AuthorityResponse>> getResponsesByPost(@PathVariable String postId) {
        return ResponseEntity.ok(authorityService.getResponsesByPost(postId));
    }

    @GetMapping("/authorities/dashboard/{authorityId}")
    public ResponseEntity<Map<String, Object>> getAuthorityDashboard(@PathVariable String authorityId) {
        return ResponseEntity.ok(authorityService.getAuthorityDashboardMetrics(authorityId));
    }
}
