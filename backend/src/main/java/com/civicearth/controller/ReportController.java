package com.civicearth.controller;

import com.civicearth.dto.ReportRequest;
import com.civicearth.model.Report;
import com.civicearth.security.UserDetailsImpl;
import com.civicearth.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/authorities/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @PostMapping("/generate")
    @PreAuthorize("hasRole('AUTHORITY')")
    public ResponseEntity<?> generateReport(@Valid @RequestBody ReportRequest request,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            Report report = reportService.generateReport(userDetails.getId(), request.getReportType());
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error generating report: " + e.getMessage());
        }
    }

    @GetMapping("/{authorityId}")
    @PreAuthorize("hasRole('AUTHORITY') or hasRole('CITIZEN')")
    public ResponseEntity<List<Report>> getReportsByAuthority(@PathVariable String authorityId) {
        return ResponseEntity.ok(reportService.getReportsForAuthority(authorityId));
    }
}
