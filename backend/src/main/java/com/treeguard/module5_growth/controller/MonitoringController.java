package com.treeguard.module5_growth.controller;

import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module5_growth.dto.MonitoringComparisonResponse;
import com.treeguard.module5_growth.dto.MonitoringRequest;
import com.treeguard.module5_growth.dto.MonitoringResponse;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import com.treeguard.module5_growth.service.MonitoringService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/monitoring")
public class MonitoringController {

    @Autowired
    private MonitoringService monitoringService;

    @PostMapping(value = "/{treeId}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> addMonitoringRecord(
            @PathVariable Long treeId,
            @RequestParam("healthStatus") HealthStatus healthStatus,
            @RequestParam("survivalStatus") SurvivalStatus survivalStatus,
            @RequestParam(value = "growthObservation", required = false) String growthObservation,
            @RequestParam(value = "foliageCondition", required = false) String foliageCondition,
            @RequestParam(value = "estimatedHeightCm", required = false) Double estimatedHeightCm,
            @RequestParam(value = "canopySpreadCm", required = false) Double canopySpreadCm,
            @RequestParam(value = "remarks", required = false) String remarks,
            @RequestParam(value = "file", required = false) MultipartFile file,
            Authentication authentication) {
        try {
            MonitoringRequest request = new MonitoringRequest();
            request.setHealthStatus(healthStatus);
            request.setSurvivalStatus(survivalStatus);
            request.setGrowthObservation(growthObservation);
            request.setFoliageCondition(foliageCondition);
            request.setEstimatedHeightCm(estimatedHeightCm);
            request.setCanopySpreadCm(canopySpreadCm);
            request.setRemarks(remarks);

            String username = authentication.getName();
            MonitoringRecord record = monitoringService.recordMonitoringUpdate(treeId, request, file, username);
            return ResponseEntity.ok(MonitoringResponse.fromEntity(record));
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
            err.put("message", "Failed to save monitoring update: " + e.getMessage());
            return ResponseEntity.internalServerError().body(err);
        }
    }

    @GetMapping("/tree/{treeId}")
    public ResponseEntity<?> getTreeMonitoringHistory(@PathVariable Long treeId) {
        try {
            List<MonitoringResponse> history = monitoringService.getTreeMonitoringHistory(treeId);
            return ResponseEntity.ok(history);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }

    @GetMapping("/compare/{treeId}")
    public ResponseEntity<?> getMonitoringComparison(@PathVariable Long treeId) {
        try {
            MonitoringComparisonResponse comparison = monitoringService.getComparison(treeId);
            return ResponseEntity.ok(comparison);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }
}
