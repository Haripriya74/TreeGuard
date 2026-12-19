package com.treeguard.module5_growth.dto;

import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import java.time.LocalDateTime;

public class MonitoringResponse {
    private Long id;
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String species;
    private Long caretakerId;
    private String caretakerName;
    private LocalDateTime recordedDate;
    private String imagePath;
    private HealthStatus healthStatus;
    private SurvivalStatus survivalStatus;
    private String growthObservation;
    private String foliageCondition;
    private Double estimatedHeightCm;
    private Double canopySpreadCm;
    private String remarks;

    public static MonitoringResponse fromEntity(MonitoringRecord record) {
        MonitoringResponse resp = new MonitoringResponse();
        resp.setId(record.getId());
        if (record.getTree() != null) {
            resp.setTreeId(record.getTree().getId());
            resp.setTreeCode(record.getTree().getTreeCode());
            resp.setTreeName(record.getTree().getTreeName());
            resp.setSpecies(record.getTree().getSpecies());
        }
        if (record.getCaretaker() != null) {
            resp.setCaretakerId(record.getCaretaker().getId());
            resp.setCaretakerName(record.getCaretaker().getFullName());
        }
        resp.setRecordedDate(record.getRecordedDate());
        resp.setImagePath(record.getImagePath());
        resp.setHealthStatus(record.getHealthStatus());
        resp.setSurvivalStatus(record.getSurvivalStatus());
        resp.setGrowthObservation(record.getGrowthObservation());
        resp.setFoliageCondition(record.getFoliageCondition());
        resp.setEstimatedHeightCm(record.getEstimatedHeightCm());
        resp.setCanopySpreadCm(record.getCanopySpreadCm());
        resp.setRemarks(record.getRemarks());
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

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public Long getCaretakerId() { return caretakerId; }
    public void setCaretakerId(Long caretakerId) { this.caretakerId = caretakerId; }

    public String getCaretakerName() { return caretakerName; }
    public void setCaretakerName(String caretakerName) { this.caretakerName = caretakerName; }

    public LocalDateTime getRecordedDate() { return recordedDate; }
    public void setRecordedDate(LocalDateTime recordedDate) { this.recordedDate = recordedDate; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public HealthStatus getHealthStatus() { return healthStatus; }
    public void setHealthStatus(HealthStatus healthStatus) { this.healthStatus = healthStatus; }

    public SurvivalStatus getSurvivalStatus() { return survivalStatus; }
    public void setSurvivalStatus(SurvivalStatus survivalStatus) { this.survivalStatus = survivalStatus; }

    public String getGrowthObservation() { return growthObservation; }
    public void setGrowthObservation(String growthObservation) { this.growthObservation = growthObservation; }

    public String getFoliageCondition() { return foliageCondition; }
    public void setFoliageCondition(String foliageCondition) { this.foliageCondition = foliageCondition; }

    public Double getEstimatedHeightCm() { return estimatedHeightCm; }
    public void setEstimatedHeightCm(Double estimatedHeightCm) { this.estimatedHeightCm = estimatedHeightCm; }

    public Double getCanopySpreadCm() { return canopySpreadCm; }
    public void setCanopySpreadCm(Double canopySpreadCm) { this.canopySpreadCm = canopySpreadCm; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
