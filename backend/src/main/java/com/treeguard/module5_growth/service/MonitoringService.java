package com.treeguard.module5_growth.service;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module3_caretakers.repository.CaretakerAssignmentRepository;
import com.treeguard.module3_caretakers.service.CaretakerService;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module5_growth.dto.MonitoringComparisonResponse;
import com.treeguard.module5_growth.dto.MonitoringRequest;
import com.treeguard.module5_growth.dto.MonitoringResponse;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import com.treeguard.module5_growth.repository.MonitoringRecordRepository;
import com.treeguard.module6_recommendations.service.RuleBasedRecommendationEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class MonitoringService {

    @Value("${treeguard.app.uploadDir:./uploads/images}")
    private String uploadDir;

    @Autowired
    private MonitoringRecordRepository monitoringRecordRepository;

    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CaretakerService caretakerService;

    @Autowired(required = false)
    private CaretakerAssignmentRepository assignmentRepository;

    @Autowired(required = false)
    private HealthRecordRepository healthRecordRepository;

    @Autowired
    private RuleBasedRecommendationEngine recommendationEngine;

    public MonitoringRecord recordMonitoringUpdate(Long treeId, MonitoringRequest request, MultipartFile file, String username) throws IOException {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with id: " + treeId));

        // Authorization check
        if (!caretakerService.isTreeAssignedToUser(treeId, username)) {
            throw new AccessDeniedException("Access denied: You are not authorized to log updates for this tree.");
        }

        User caretaker = userRepository.findByUsername(username).orElse(null);

        String imagePath = null;
        if (file != null && !file.isEmpty()) {
            File uploadFolder = new File(uploadDir);
            if (!uploadFolder.exists()) {
                uploadFolder.mkdirs();
            }

            String extension = ".jpg";
            String originalFilename = file.getOriginalFilename();
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            String savedFileName = "growth_" + tree.getTreeCode() + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;
            Path targetPath = Paths.get(uploadDir, savedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            imagePath = "/uploads/images/" + savedFileName;
        }

        MonitoringRecord record = new MonitoringRecord();
        record.setTree(tree);
        record.setCaretaker(caretaker);
        record.setRecordedDate(LocalDateTime.now());
        record.setImagePath(imagePath);
        record.setHealthStatus(request.getHealthStatus());
        record.setSurvivalStatus(request.getSurvivalStatus());
        record.setGrowthObservation(request.getGrowthObservation());
        record.setFoliageCondition(request.getFoliageCondition());
        record.setEstimatedHeightCm(request.getEstimatedHeightCm());
        record.setCanopySpreadCm(request.getCanopySpreadCm());
        record.setRemarks(request.getRemarks());

        MonitoringRecord saved = monitoringRecordRepository.save(record);

        // Trigger Module 6 Rule-Based Recommendation Engine automatically
        try {
            recommendationEngine.generateRecommendation(treeId);
        } catch (Exception e) {
            // Log but do not fail monitoring record
        }

        return saved;
    }

    public List<MonitoringResponse> getTreeMonitoringHistory(Long treeId) {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));

        return monitoringRecordRepository.findByTreeOrderByRecordedDateDesc(tree).stream()
                .map(MonitoringResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public MonitoringComparisonResponse getComparison(Long treeId) {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));

        List<MonitoringRecord> records = monitoringRecordRepository.findTop2ByTreeOrderByRecordedDateDesc(tree);

        MonitoringComparisonResponse comparison = new MonitoringComparisonResponse();
        comparison.setTreeId(tree.getId());
        comparison.setTreeCode(tree.getTreeCode());
        comparison.setTreeName(tree.getTreeName());
        comparison.setSpecies(tree.getSpecies());
        comparison.setPlantingDate(tree.getPlantingDate());

        if (assignmentRepository != null) {
            assignmentRepository.findFirstByTreeAndActiveTrue(tree)
                    .ifPresent(a -> comparison.setAssignedCaretakerName(a.getUser().getFullName()));
        }

        long totalCount = monitoringRecordRepository.countByTree(tree);
        comparison.setTotalUpdatesCount((int) totalCount);

        List<MonitoringResponse> history = monitoringRecordRepository.findByTreeOrderByRecordedDateAsc(tree).stream()
                .map(MonitoringResponse::fromEntity)
                .collect(Collectors.toList());
        comparison.setHistory(history);

        // Populate baseline record from initial HealthRecord if exists
        if (healthRecordRepository != null) {
            healthRecordRepository.findFirstByTreeOrderByInspectedAtAsc(tree).ifPresent(hr -> {
                MonitoringResponse baseResp = new MonitoringResponse();
                baseResp.setTreeId(tree.getId());
                baseResp.setTreeCode(tree.getTreeCode());
                baseResp.setTreeName(tree.getTreeName());
                baseResp.setSpecies(tree.getSpecies());
                baseResp.setRecordedDate(hr.getInspectedAt());
                baseResp.setImagePath(hr.getImagePath());
                baseResp.setHealthStatus(hr.getPredictedHealth());
                baseResp.setSurvivalStatus(hr.getPredictedHealth() == HealthStatus.HEALTHY ? SurvivalStatus.SURVIVED :
                        hr.getPredictedHealth() == HealthStatus.DEAD ? SurvivalStatus.DEAD : SurvivalStatus.AT_RISK);
                baseResp.setGrowthObservation("Initial tree registration baseline");
                baseResp.setFoliageCondition("Baseline canopy");
                comparison.setBaselineRecord(baseResp);

                if (comparison.getCurrentHealthStatus() == null && hr.getPredictedHealth() != null) {
                    comparison.setCurrentHealthStatus(hr.getPredictedHealth().name());
                }
            });
        }

        if (!records.isEmpty()) {
            MonitoringResponse latestResp = MonitoringResponse.fromEntity(records.get(0));
            comparison.setLatestRecord(latestResp);
            comparison.setCurrentHealthStatus(latestResp.getHealthStatus() != null ? latestResp.getHealthStatus().name() : "UNKNOWN");
        }

        if (records.size() > 1) {
            MonitoringRecord latest = records.get(0);
            MonitoringRecord prev = records.get(1);
            comparison.setPreviousRecord(MonitoringResponse.fromEntity(prev));

            // Height growth delta if measured
            if (latest.getEstimatedHeightCm() != null && prev.getEstimatedHeightCm() != null) {
                double diff = latest.getEstimatedHeightCm() - prev.getEstimatedHeightCm();
                comparison.setHeightGrowthDiff(String.format("%+.1f cm", diff));
            } else {
                comparison.setHeightGrowthDiff("No height measurement recorded for comparison");
            }

            // Canopy spread delta if measured
            if (latest.getCanopySpreadCm() != null && prev.getCanopySpreadCm() != null) {
                double cdiff = latest.getCanopySpreadCm() - prev.getCanopySpreadCm();
                comparison.setCanopyGrowthDiff(String.format("%+.1f cm", cdiff));
            } else {
                comparison.setCanopyGrowthDiff("No canopy spread measurement recorded");
            }

            comparison.setHealthProgression(prev.getHealthStatus() + " -> " + latest.getHealthStatus());
            comparison.setSurvivalProgression(prev.getSurvivalStatus() + " -> " + latest.getSurvivalStatus());
        } else if (records.size() == 1) {
            comparison.setHeightGrowthDiff("First monitoring record logged");
            comparison.setCanopyGrowthDiff("First monitoring record logged");
            comparison.setHealthProgression("Initial assessment: " + records.get(0).getHealthStatus());
            comparison.setSurvivalProgression("Initial assessment: " + records.get(0).getSurvivalStatus());
        } else {
            comparison.setHeightGrowthDiff("No measurements recorded yet");
            comparison.setCanopyGrowthDiff("No measurements recorded yet");
            comparison.setHealthProgression("Pending initial periodic assessment");
            comparison.setSurvivalProgression("Pending initial periodic assessment");
        }

        if (comparison.getCurrentHealthStatus() == null) {
            comparison.setCurrentHealthStatus("UNKNOWN");
        }

        return comparison;
    }
}
