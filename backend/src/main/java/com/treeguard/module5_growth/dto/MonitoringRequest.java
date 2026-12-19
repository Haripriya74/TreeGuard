package com.treeguard.module5_growth.dto;

import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import jakarta.validation.constraints.NotNull;

public class MonitoringRequest {
    @NotNull
    private HealthStatus healthStatus;

    @NotNull
    private SurvivalStatus survivalStatus;

    private String growthObservation;
    private String foliageCondition;
    private Double estimatedHeightCm;
    private Double canopySpreadCm;
    private String remarks;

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
