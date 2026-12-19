package com.treeguard.module4_health.service;

import com.treeguard.module4_health.entity.HealthStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.Locale;

@Service
public class HealthModelService {
    @Autowired
    private AiVisionClient aiVisionClient;

    public HealthClassificationResult classifyHealth(
            File imageFile,
            ImagePreprocessingService.PreprocessedImageResult prepResult,
            AiVisionClient.AiScanResult scan) {
        if (imageFile != null && imageFile.exists()) {
            if (scan == null) {
                scan = aiVisionClient.fullScan(imageFile);
            }
            if (!scan.isPlant()) {
                String errorMsg = scan.getError() != null && !scan.getError().isBlank()
                        ? scan.getError()
                        : AiVisionClient.REJECTION_MESSAGE;
                throw new IllegalArgumentException(errorMsg);
            }

            if (scan.getHealth() != null) {
                return classifyAiHealth(scan);
            }
        }

        return unknownHealthResult();
    }

    public void applyTeachableMachinePrediction(
            HealthClassificationResult result,
            String className,
            Double confidence) {
        validateTeachableMachinePrediction(className, confidence);
        if (className == null && confidence == null) {
            return;
        }

        String normalizedClass = className.trim().toLowerCase(Locale.ROOT);
        if ("healthy".equals(normalizedClass)) {
            result.setStatus(HealthStatus.HEALTHY);
        } else if ("dead".equals(normalizedClass)) {
            result.setStatus(HealthStatus.DEAD);
        } else {
            result.setStatus(HealthStatus.UNHEALTHY);
        }

        result.setConfidence(confidence);
        result.setExplanation(String.format(
                Locale.ROOT,
                "Teachable Machine predicts %s (%.1f%% model confidence).",
                className.trim(),
                confidence * 100.0));
    }

    public void validateTeachableMachinePrediction(String className, Double confidence) {
        if (className == null && confidence == null) {
            return;
        }
        if (className == null || confidence == null
                || !Double.isFinite(confidence) || confidence < 0.0 || confidence > 1.0) {
            throw new IllegalArgumentException("A valid health class and confidence between 0 and 1 are required.");
        }

        String normalizedClass = className.trim().toLowerCase(Locale.ROOT);
        if ("healthy".equals(normalizedClass) || "diseased".equals(normalizedClass) || "dead".equals(normalizedClass)) {
            if (confidence < 0.60) {
                throw new IllegalArgumentException("Unable to determine tree health. Please upload a clearer image.");
            }
            return;
        }
        throw new IllegalArgumentException("Health class must be Healthy, Diseased, or Dead.");
    }

    /**
     * Comprehensive multi-feature plant-vision inference.
     * Evaluates leaf shape deformation (solidity, curling), cellular surface texture
     * (GLCM homogeneity, contrast), and visible lesion necrosis — NEVER color alone.
     */
    public HealthClassificationResult classifyHealth(File imageFile, ImagePreprocessingService.PreprocessedImageResult prepResult) {
        return classifyHealth(imageFile, prepResult, null);
    }

    private HealthClassificationResult classifyAiHealth(AiVisionClient.AiScanResult scan) {
        HealthClassificationResult result = new HealthClassificationResult();
        String aiStatus = scan.getHealth().getStatus();
        double confidence = scan.getHealth().getConfidence();
        if (aiStatus == null || aiStatus.isBlank()
                || "UNKNOWN".equalsIgnoreCase(aiStatus)
                || "Unable to determine".equalsIgnoreCase(aiStatus)) {
            return unknownHealthResult();
        } else if ("DEAD".equalsIgnoreCase(aiStatus)) {
            result.setStatus(HealthStatus.DEAD);
            result.setConfidence(confidence / 100.0);
            result.setExplanation(scan.getHealth().getExplanation());
        } else if ("STRESSED".equalsIgnoreCase(aiStatus)) {
            result.setStatus(HealthStatus.STRESSED);
            result.setConfidence(confidence / 100.0);
            result.setExplanation(scan.getHealth().getExplanation());
        } else if ("UNHEALTHY".equalsIgnoreCase(aiStatus) || "DISEASED".equalsIgnoreCase(aiStatus)) {
            result.setStatus(HealthStatus.UNHEALTHY);
            result.setConfidence(confidence / 100.0);
            result.setExplanation(scan.getHealth().getExplanation());
        } else if ("HEALTHY".equalsIgnoreCase(aiStatus)) {
            result.setStatus(HealthStatus.HEALTHY);
            result.setConfidence(confidence / 100.0);
            result.setExplanation(scan.getHealth().getExplanation());
        } else {
            return unknownHealthResult();
        }

        if (scan.getFeatures() != null && !scan.getFeatures().isEmpty()) {
            result.setStructuralMetrics(scan.getFeatures().toString());
        }
        return result;
    }

    private HealthClassificationResult unknownHealthResult() {
        HealthClassificationResult result = new HealthClassificationResult();
        result.setStatus(HealthStatus.UNKNOWN);
        result.setConfidence(0.0);
        result.setExplanation(
                "Health prediction is unavailable because no validated labeled health model is installed.");
        return result;
    }

    public HealthClassificationResult classifyHealth(ImagePreprocessingService.PreprocessedImageResult prepResult) {
        return classifyHealth(null, prepResult);
    }

    public static class HealthClassificationResult {
        private HealthStatus status;
        private double confidence;
        private String explanation;
        private String structuralMetrics;

        public HealthStatus getStatus() { return status; }
        public void setStatus(HealthStatus status) { this.status = status; }

        public double getConfidence() { return confidence; }
        public void setConfidence(double confidence) { this.confidence = confidence; }

        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }

        public String getStructuralMetrics() { return structuralMetrics; }
        public void setStructuralMetrics(String structuralMetrics) { this.structuralMetrics = structuralMetrics; }
    }
}
