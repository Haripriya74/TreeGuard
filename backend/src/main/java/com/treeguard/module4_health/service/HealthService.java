package com.treeguard.module4_health.service;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module3_caretakers.service.CaretakerService;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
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

@Service
public class HealthService {
    @Value("${treeguard.app.uploadDir:./uploads/images}")
    private String uploadDir;

    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HealthRecordRepository healthRecordRepository;

    @Autowired
    private ImagePreprocessingService preprocessingService;

    @Autowired
    private HealthModelService healthModelService;

    @Autowired
    private CaretakerService caretakerService;

    public HealthRecord analyzeAndSaveTreeHealth(Long treeId, MultipartFile file, String notes, String username) throws IOException {
        return analyzeAndSaveTreeHealth(treeId, file, notes, username, null);
    }

    public HealthRecord analyzeAndSaveTreeHealth(
            Long treeId,
            MultipartFile file,
            String notes,
            String username,
            AiVisionClient.AiScanResult scan) throws IOException {
        return analyzeAndSaveTreeHealth(treeId, file, notes, username, scan, null, null);
    }

    public HealthRecord analyzeAndSaveTreeHealth(
            Long treeId,
            MultipartFile file,
            String notes,
            String username,
            AiVisionClient.AiScanResult scan,
            String modelClass,
            Double modelConfidence) throws IOException {
        validateImage(file);
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with id: " + treeId));

        // Authorization check: Caretaker can only analyze assigned trees
        if (!caretakerService.isTreeAssignedToUser(treeId, username)) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied: You are not assigned to monitor this tree.");
        }

        User user = userRepository.findByUsername(username).orElse(null);

        // Ensure upload directory exists
        File uploadFolder = new File(uploadDir);
        if (!uploadFolder.exists()) {
            uploadFolder.mkdirs();
        }

        // Save original file
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        } else {
            extension = ".jpg";
        }

        String savedFileName = "health_" + tree.getTreeCode() + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;
        Path targetPath = Paths.get(uploadDir, savedFileName);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        // Run Preprocessing
        ImagePreprocessingService.PreprocessedImageResult prepResult =
                preprocessingService.preprocess(targetPath.toFile());

        // Run CNN Health Model
        HealthModelService.HealthClassificationResult classResult =
                healthModelService.classifyHealth(targetPath.toFile(), prepResult, scan);
        healthModelService.applyTeachableMachinePrediction(classResult, modelClass, modelConfidence);

        // Save Health Record
        HealthRecord record = new HealthRecord();
        record.setTree(tree);
        record.setCaretaker(user);
        record.setImagePath("/uploads/images/" + savedFileName);
        record.setPredictedHealth(classResult.getStatus());
        record.setConfidenceScore(classResult.getConfidence());
        record.setInspectedAt(LocalDateTime.now());
        String combinedNotes;
        if (notes != null && !notes.isBlank()) {
            if (classResult.getExplanation() != null && !classResult.getExplanation().isBlank()) {
                combinedNotes = notes.trim() + " (" + classResult.getExplanation() + ")";
            } else {
                combinedNotes = notes.trim();
            }
        } else {
            combinedNotes = classResult.getExplanation();
        }
        if (combinedNotes != null && combinedNotes.length() > 490) {
            combinedNotes = combinedNotes.substring(0, 490);
        }
        record.setNotes(combinedNotes);
        record.setPreprocessingInfo(classResult.getStructuralMetrics() != null ? classResult.getStructuralMetrics() : prepResult.getDetails());

        return healthRecordRepository.save(record);
    }

    public void validateTeachableMachinePrediction(String modelClass, Double modelConfidence) {
        healthModelService.validateTeachableMachinePrediction(modelClass, modelConfidence);
    }

    private void validateImage(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a tree image to upload.");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("Tree images must be 10 MB or smaller.");
        }
        String contentType = file.getContentType();
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        boolean isImageExtension = filename.endsWith(".jpg") || filename.endsWith(".jpeg") || filename.endsWith(".png");
        boolean isImageMime = contentType != null && (contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png") || contentType.equalsIgnoreCase("image/jpg"));
        if (!isImageMime && !isImageExtension) {
            throw new IllegalArgumentException("Only JPG, JPEG, and PNG images are supported.");
        }
    }

    public List<HealthRecord> getHealthRecordsByTree(Long treeId) {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));
        return healthRecordRepository.findByTreeOrderByInspectedAtDesc(tree);
    }

    public HealthRecord getLatestHealthRecord(Long treeId) {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found: " + treeId));
        return healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(tree).orElse(null);
    }
}
