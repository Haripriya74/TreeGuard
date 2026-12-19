package com.treeguard.module4_health.controller;

import com.treeguard.module4_health.dto.HealthAnalysisResponse;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.service.HealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/health")
public class HealthController {

    @Autowired
    private HealthService healthService;

    @PostMapping("/analyze/{treeId}")
    public ResponseEntity<?> analyzeTreeHealth(
            @PathVariable Long treeId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(value = "modelClass", required = false) String modelClass,
            @RequestParam(value = "modelConfidence", required = false) Double modelConfidence,
            Authentication authentication) {
        try {
            if (file.isEmpty()) {
                Map<String, Object> err = new HashMap<>();
                err.put("success", false);
                err.put("message", "Please select a valid tree image to upload.");
                return ResponseEntity.badRequest().body(err);
            }

            String username = authentication.getName();
            HealthRecord record = healthService.analyzeAndSaveTreeHealth(
                    treeId, file, notes, username, null, modelClass, modelConfidence);
            return ResponseEntity.ok(HealthAnalysisResponse.fromEntity(record));
        } catch (AccessDeniedException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(403).body(err);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        } catch (Exception e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", "Health analysis failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(err);
        }
    }

    @GetMapping("/tree/{treeId}")
    public ResponseEntity<?> getTreeHealthRecords(@PathVariable Long treeId) {
        try {
            List<HealthAnalysisResponse> records = healthService.getHealthRecordsByTree(treeId).stream()
                    .map(HealthAnalysisResponse::fromEntity)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(records);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }

    @GetMapping("/latest/{treeId}")
    public ResponseEntity<?> getLatestHealthRecord(@PathVariable Long treeId) {
        try {
            HealthRecord record = healthService.getLatestHealthRecord(treeId);
            if (record == null) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.ok(HealthAnalysisResponse.fromEntity(record));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }
}
