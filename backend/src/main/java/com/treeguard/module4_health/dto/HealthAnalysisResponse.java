package com.treeguard.module4_health.dto;

import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import java.time.LocalDateTime;

public class HealthAnalysisResponse {
    private Long id;
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String imagePath;
    private HealthStatus predictedHealth;
    private Double confidenceScore;
    private Integer confidencePercentage;
    private LocalDateTime inspectedAt;
    private String notes;
    private String caretakerName;
    private String preprocessingInfo;

    public static HealthAnalysisResponse fromEntity(HealthRecord record) {
        HealthAnalysisResponse resp = new HealthAnalysisResponse();
        resp.setId(record.getId());
        if (record.getTree() != null) {
            resp.setTreeId(record.getTree().getId());
            resp.setTreeCode(record.getTree().getTreeCode());
            resp.setTreeName(record.getTree().getTreeName());
        }
        if (record.getCaretaker() != null) {
            resp.setCaretakerName(record.getCaretaker().getFullName());
        }
        resp.setImagePath(record.getImagePath());
        resp.setPredictedHealth(record.getPredictedHealth());
        resp.setConfidenceScore(record.getConfidenceScore());
        if (record.getConfidenceScore() != null) {
            resp.setConfidencePercentage((int) Math.round(record.getConfidenceScore() * 100));
        }
        resp.setInspectedAt(record.getInspectedAt());
        resp.setNotes(record.getNotes());
        resp.setPreprocessingInfo(record.getPreprocessingInfo());
        return resp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public HealthStatus getPredictedHealth() { return predictedHealth; }
    public void setPredictedHealth(HealthStatus predictedHealth) { this.predictedHealth = predictedHealth; }

    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }

    public Integer getConfidencePercentage() { return confidencePercentage; }
    public void setConfidencePercentage(Integer confidencePercentage) { this.confidencePercentage = confidencePercentage; }

    public LocalDateTime getInspectedAt() { return inspectedAt; }
    public void setInspectedAt(LocalDateTime inspectedAt) { this.inspectedAt = inspectedAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getCaretakerName() { return caretakerName; }
    public void setCaretakerName(String caretakerName) { this.caretakerName = caretakerName; }

    public String getPreprocessingInfo() { return preprocessingInfo; }
    public void setPreprocessingInfo(String preprocessingInfo) { this.preprocessingInfo = preprocessingInfo; }
}
