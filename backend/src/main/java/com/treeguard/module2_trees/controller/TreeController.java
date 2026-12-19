package com.treeguard.module2_trees.controller;

import com.treeguard.module2_trees.dto.TreeRequest;
import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.service.TreeService;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module6_recommendations.entity.Recommendation;
import com.treeguard.module6_recommendations.repository.RecommendationRepository;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/trees")
public class TreeController {

    @Autowired
    private TreeService treeService;

    @Autowired
    private com.treeguard.module4_health.service.AiVisionClient aiVisionClient;

    @Autowired
    private HealthRecordRepository healthRecordRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @PostMapping(value = {"/detect-species", "/verify-plant"}, consumes = "multipart/form-data")
    public ResponseEntity<?> detectSpecies(@RequestParam("photo") MultipartFile photo) {
        try {
            if (photo == null || photo.isEmpty()) {
                Map<String, Object> err = new HashMap<>();
                err.put("success", false);
                err.put("message", "Tree photo is required for species detection.");
                return ResponseEntity.badRequest().body(err);
            }

            com.treeguard.module4_health.service.AiVisionClient.AiScanResult scan = aiVisionClient.fullScan(photo);
            if (!scan.isPlant()) {
                String errorMsg = scan.getError() != null && !scan.getError().isBlank()
                        ? scan.getError() : com.treeguard.module4_health.service.AiVisionClient.REJECTION_MESSAGE;
                Map<String, Object> err = new HashMap<>();
                err.put("success", false);
                err.put("isPlant", false);
                err.put("error", errorMsg);
                err.put("message", errorMsg);
                return ResponseEntity.badRequest().body(err);
            }

            Map<String, Object> resp = new HashMap<>();
            resp.put("success", true);
            resp.put("isPlant", true);
            if (scan.getSpecies() != null) {
                resp.put("detectedSpecies", scan.getSpecies().getName());
                resp.put("scientificName", scan.getSpecies().getScientificName());
                resp.put("family", scan.getSpecies().getFamily());
                resp.put("confidence", scan.getSpecies().getConfidence());
                resp.put("confidencePercentage", (int) Math.round(scan.getSpecies().getConfidence()));
                resp.put("isUncertain", "Unable to determine".equalsIgnoreCase(scan.getSpecies().getName()));
            } else {
                resp.put("detectedSpecies", "Unable to determine");
                resp.put("confidencePercentage", 0);
                resp.put("isUncertain", true);
            }

            if (scan.getHealth() != null) {
                resp.put("healthStatus", scan.getHealth().getStatus());
                resp.put("healthConfidence", scan.getHealth().getConfidence());
                resp.put("explanation", scan.getHealth().getExplanation());
            }
            resp.put("features", scan.getFeatures());

            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", "Species detection failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(err);
        }
    }

    @GetMapping("/public/{treeCode}")
    public ResponseEntity<?> getPublicTreeByCode(@PathVariable String treeCode) {
        try {
            Tree tree = treeService.getTreeByCode(treeCode.trim());
            TreeResponse response = TreeResponse.fromEntity(tree);
            healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(tree).ifPresent(record -> {
                response.setLatestHealthStatus(record.getPredictedHealth().name());
                response.setLatestHealthImagePath(record.getImagePath());
                if (record.getConfidenceScore() != null) {
                    response.setLatestHealthConfidencePercentage(
                            (int) Math.round(record.getConfidenceScore() * 100));
                }
            });
            recommendationRepository.findFirstByTreeOrderByGeneratedAtDesc(tree).ifPresent(recommendation -> {
                response.setLatestRecommendation(recommendation.getRecommendationText());
                response.setLatestRecommendationPriority(recommendation.getPriority().name());
                response.setLatestFertilizerRecommendation(recommendation.getFertilizerRecommendation());
            });
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(404).body(error);
        }
    }

    @PostMapping(consumes = "application/json")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> registerTree(@Valid @RequestBody TreeRequest request) {
        Map<String, Object> error = new HashMap<>();
        error.put("success", false);
        error.put("message",
                "Photo-based plant validation is required before saving a tree. Use /api/trees/with-photo so faces, cars, and unrelated objects are rejected before a QR code or tree record is created.");
        return ResponseEntity.badRequest().body(error);
    }

    @PostMapping(value = "/with-photo", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> registerTreeWithPhoto(
            @RequestPart(value = "tree", required = false) TreeRequest request,
            @RequestPart("photo") MultipartFile photo,
            @RequestParam(value = "modelClass", required = false) String modelClass,
            @RequestParam(value = "modelConfidence", required = false) Double modelConfidence,
            Authentication authentication) {
        try {
            TreeService.TreeRegistrationResult result = treeService.registerTreeWithInitialPhoto(
                    request, photo, authentication.getName(), modelClass, modelConfidence);
            Map<String, Object> response = new HashMap<>();
            response.put("tree", treeService.toEnrichedResponse(result.getTree()));
            response.put("initialHealth", com.treeguard.module4_health.dto.HealthAnalysisResponse.fromEntity(result.getBaselineHealth()));
            response.put("message", "Tree registered successfully with baseline health analysis.");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to register tree: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping
    public ResponseEntity<List<TreeResponse>> getAllTrees() {
        return ResponseEntity.ok(treeService.getAllTreesEnriched());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getTreeById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(treeService.getTreeByIdEnriched(id));
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(404).body(error);
        }
    }

    @GetMapping("/code/{treeCode}")
    public ResponseEntity<?> getTreeByCode(@PathVariable String treeCode) {
        try {
            return ResponseEntity.ok(treeService.getTreeByCodeEnriched(treeCode.trim()));
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(404).body(error);
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateTree(@PathVariable Long id, @Valid @RequestBody TreeRequest request) {
        try {
            Tree tree = treeService.updateTree(id, request);
            return ResponseEntity.ok(TreeResponse.fromEntity(tree));
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTree(@PathVariable Long id) {
        try {
            treeService.deleteTree(id);
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("message", "Tree deactivated successfully");
            return ResponseEntity.ok(res);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(404).body(error);
        }
    }
}
