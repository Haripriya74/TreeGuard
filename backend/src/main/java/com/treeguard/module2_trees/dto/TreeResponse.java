package com.treeguard.module2_trees.dto;

import com.treeguard.module2_trees.entity.Tree;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TreeResponse {
    private Long id;
    private String treeCode;
    private String treeName;
    private String species;
    private LocalDate plantingDate;
    private Integer ageInMonths;
    private Double latitude;
    private Double longitude;
    private String locationAddress;
    private LocalDate registrationDate;
    private String qrCodeData;
    private String qrCodeUrl;
    private String qrCodeImagePath;
    private String status;
    private LocalDateTime createdAt;
    
    // Additional tracking summaries
    private String latestHealthStatus;
    private String latestSurvivalStatus;
    private String assignedCaretakerName;
    private Long assignedCaretakerId;
    private String latestRecommendation;
    private String latestRecommendationPriority;
    private String latestHealthImagePath;
    private Integer latestHealthConfidencePercentage;
    private String latestFertilizerRecommendation;

    public static TreeResponse fromEntity(Tree tree) {
        TreeResponse response = new TreeResponse();
        response.setId(tree.getId());
        response.setTreeCode(tree.getTreeCode());
        response.setTreeName(tree.getTreeName());
        response.setSpecies(tree.getSpecies());
        response.setPlantingDate(tree.getPlantingDate());
        response.setAgeInMonths(tree.getAgeInMonths());
        response.setLatitude(tree.getLatitude());
        response.setLongitude(tree.getLongitude());
        response.setLocationAddress(tree.getLocationAddress());
        response.setRegistrationDate(tree.getRegistrationDate());
        response.setQrCodeData(tree.getQrCodeData());
        response.setQrCodeUrl(tree.getQrCodeUrl());
        response.setQrCodeImagePath(tree.getQrCodeImagePath());
        response.setStatus(tree.getStatus());
        response.setCreatedAt(tree.getCreatedAt());
        return response;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public LocalDate getPlantingDate() { return plantingDate; }
    public void setPlantingDate(LocalDate plantingDate) { this.plantingDate = plantingDate; }

    public Integer getAgeInMonths() { return ageInMonths; }
    public void setAgeInMonths(Integer ageInMonths) { this.ageInMonths = ageInMonths; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getLocationAddress() { return locationAddress; }
    public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }

    public LocalDate getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(LocalDate registrationDate) { this.registrationDate = registrationDate; }

    public String getQrCodeData() { return qrCodeData; }
    public void setQrCodeData(String qrCodeData) { this.qrCodeData = qrCodeData; }

    public String getQrCodeUrl() { return qrCodeUrl; }
    public void setQrCodeUrl(String qrCodeUrl) { this.qrCodeUrl = qrCodeUrl; }

    public String getQrCodeImagePath() { return qrCodeImagePath; }
    public void setQrCodeImagePath(String qrCodeImagePath) { this.qrCodeImagePath = qrCodeImagePath; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getLatestHealthStatus() { return latestHealthStatus; }
    public void setLatestHealthStatus(String latestHealthStatus) { this.latestHealthStatus = latestHealthStatus; }

    public String getLatestSurvivalStatus() { return latestSurvivalStatus; }
    public void setLatestSurvivalStatus(String latestSurvivalStatus) { this.latestSurvivalStatus = latestSurvivalStatus; }

    public String getAssignedCaretakerName() { return assignedCaretakerName; }
    public void setAssignedCaretakerName(String assignedCaretakerName) { this.assignedCaretakerName = assignedCaretakerName; }

    public Long getAssignedCaretakerId() { return assignedCaretakerId; }
    public void setAssignedCaretakerId(Long assignedCaretakerId) { this.assignedCaretakerId = assignedCaretakerId; }

    public String getLatestRecommendation() { return latestRecommendation; }
    public void setLatestRecommendation(String latestRecommendation) { this.latestRecommendation = latestRecommendation; }

    public String getLatestRecommendationPriority() { return latestRecommendationPriority; }
    public void setLatestRecommendationPriority(String latestRecommendationPriority) { this.latestRecommendationPriority = latestRecommendationPriority; }

    public String getLatestHealthImagePath() { return latestHealthImagePath; }
    public void setLatestHealthImagePath(String latestHealthImagePath) { this.latestHealthImagePath = latestHealthImagePath; }

    public Integer getLatestHealthConfidencePercentage() { return latestHealthConfidencePercentage; }
    public void setLatestHealthConfidencePercentage(Integer latestHealthConfidencePercentage) { this.latestHealthConfidencePercentage = latestHealthConfidencePercentage; }

    public String getLatestFertilizerRecommendation() { return latestFertilizerRecommendation; }
    public void setLatestFertilizerRecommendation(String latestFertilizerRecommendation) { this.latestFertilizerRecommendation = latestFertilizerRecommendation; }
}
