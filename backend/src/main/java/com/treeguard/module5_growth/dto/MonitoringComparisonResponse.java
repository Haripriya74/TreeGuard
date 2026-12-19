package com.treeguard.module5_growth.dto;

import java.time.LocalDate;
import java.util.List;

public class MonitoringComparisonResponse {
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String species;
    private LocalDate plantingDate;
    private String assignedCaretakerName;
    private String currentHealthStatus;
    private MonitoringResponse latestRecord;
    private MonitoringResponse previousRecord;
    private MonitoringResponse baselineRecord;
    private List<MonitoringResponse> history;
    private int totalUpdatesCount;
    private String heightGrowthDiff;
    private String canopyGrowthDiff;
    private String healthProgression;
    private String survivalProgression;

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public LocalDate getPlantingDate() { return plantingDate; }
    public void setPlantingDate(LocalDate plantingDate) { this.plantingDate = plantingDate; }

    public String getAssignedCaretakerName() { return assignedCaretakerName; }
    public void setAssignedCaretakerName(String assignedCaretakerName) { this.assignedCaretakerName = assignedCaretakerName; }

    public String getCurrentHealthStatus() { return currentHealthStatus; }
    public void setCurrentHealthStatus(String currentHealthStatus) { this.currentHealthStatus = currentHealthStatus; }

    public MonitoringResponse getLatestRecord() { return latestRecord; }
    public void setLatestRecord(MonitoringResponse latestRecord) { this.latestRecord = latestRecord; }

    public MonitoringResponse getPreviousRecord() { return previousRecord; }
    public void setPreviousRecord(MonitoringResponse previousRecord) { this.previousRecord = previousRecord; }

    public MonitoringResponse getBaselineRecord() { return baselineRecord; }
    public void setBaselineRecord(MonitoringResponse baselineRecord) { this.baselineRecord = baselineRecord; }

    public List<MonitoringResponse> getHistory() { return history; }
    public void setHistory(List<MonitoringResponse> history) { this.history = history; }

    public int getTotalUpdatesCount() { return totalUpdatesCount; }
    public void setTotalUpdatesCount(int totalUpdatesCount) { this.totalUpdatesCount = totalUpdatesCount; }

    public String getHeightGrowthDiff() { return heightGrowthDiff; }
    public void setHeightGrowthDiff(String heightGrowthDiff) { this.heightGrowthDiff = heightGrowthDiff; }

    public String getCanopyGrowthDiff() { return canopyGrowthDiff; }
    public void setCanopyGrowthDiff(String canopyGrowthDiff) { this.canopyGrowthDiff = canopyGrowthDiff; }

    public String getHealthProgression() { return healthProgression; }
    public void setHealthProgression(String healthProgression) { this.healthProgression = healthProgression; }

    public String getSurvivalProgression() { return survivalProgression; }
    public void setSurvivalProgression(String survivalProgression) { this.survivalProgression = survivalProgression; }
}
