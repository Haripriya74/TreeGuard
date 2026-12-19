package com.treeguard.module6_recommendations.controller;

import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module6_recommendations.dto.RecommendationResponse;
import com.treeguard.module6_recommendations.entity.Recommendation;
import com.treeguard.module6_recommendations.repository.RecommendationRepository;
import com.treeguard.module6_recommendations.service.RuleBasedRecommendationEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @Autowired
    private RuleBasedRecommendationEngine recommendationEngine;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private TreeRepository treeRepository;

    @PostMapping("/generate/{treeId}")
    public ResponseEntity<?> generateRecommendation(@PathVariable Long treeId) {
        try {
            Recommendation rec = recommendationEngine.generateRecommendation(treeId);
            return ResponseEntity.ok(RecommendationResponse.fromEntity(rec));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping("/tree/{treeId}")
    public ResponseEntity<?> getTreeRecommendations(@PathVariable Long treeId) {
        try {
            Tree tree = treeRepository.findById(treeId)
                    .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));
            List<RecommendationResponse> list = recommendationRepository.findByTreeOrderByGeneratedAtDesc(tree).stream()
                    .map(RecommendationResponse::fromEntity)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(list);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }

    @GetMapping("/latest/{treeId}")
    public ResponseEntity<?> getLatestRecommendation(@PathVariable Long treeId) {
        try {
            Tree tree = treeRepository.findById(treeId)
                    .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));
            Recommendation rec = recommendationRepository.findFirstByTreeOrderByGeneratedAtDesc(tree).orElse(null);
            if (rec == null) {
                // Auto generate if none exists yet
                rec = recommendationEngine.generateRecommendation(treeId);
            }
            return ResponseEntity.ok(RecommendationResponse.fromEntity(rec));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<RecommendationResponse>> getAllActiveRecommendations() {
        List<RecommendationResponse> list = recommendationRepository.findByActiveTrueOrderByGeneratedAtDesc().stream()
                .map(RecommendationResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }
}
