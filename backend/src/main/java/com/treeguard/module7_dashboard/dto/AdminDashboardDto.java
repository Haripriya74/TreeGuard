package com.treeguard.module7_dashboard.dto;

import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module5_growth.dto.MonitoringResponse;
import com.treeguard.module6_recommendations.dto.NotificationResponse;
import com.treeguard.module6_recommendations.dto.RecommendationResponse;

import java.util.List;

public class AdminDashboardDto {
    private long totalTrees;
    private long totalCaretakers;
    private long totalMonitoringUpdates;
    private long totalRecommendations;
    private long urgentAlerts;

    // Health Analytics
    private long healthyTrees;
    private long stressedTrees;
    private long unhealthyTrees;
    private long unknownTrees;

    // Survival Analytics
    private long survivedTrees;
    private long atRiskTrees;
    private long deadTrees;
    private double survivalPercentage;

    // Summaries
    private List<MonitoringResponse> recentMonitoringUpdates;
    private List<RecommendationResponse> recentRecommendations;
    private List<NotificationResponse> recentNotifications;
    private List<TreeResponse> trees;

    public long getTotalTrees() { return totalTrees; }
    public void setTotalTrees(long totalTrees) { this.totalTrees = totalTrees; }

    public long getTotalCaretakers() { return totalCaretakers; }
    public void setTotalCaretakers(long totalCaretakers) { this.totalCaretakers = totalCaretakers; }

    public long getTotalMonitoringUpdates() { return totalMonitoringUpdates; }
    public void setTotalMonitoringUpdates(long totalMonitoringUpdates) { this.totalMonitoringUpdates = totalMonitoringUpdates; }

    public long getTotalRecommendations() { return totalRecommendations; }
    public void setTotalRecommendations(long totalRecommendations) { this.totalRecommendations = totalRecommendations; }

    public long getUrgentAlerts() { return urgentAlerts; }
    public void setUrgentAlerts(long urgentAlerts) { this.urgentAlerts = urgentAlerts; }

    public long getHealthyTrees() { return healthyTrees; }
    public void setHealthyTrees(long healthyTrees) { this.healthyTrees = healthyTrees; }

    public long getStressedTrees() { return stressedTrees; }
    public void setStressedTrees(long stressedTrees) { this.stressedTrees = stressedTrees; }

    public long getUnhealthyTrees() { return unhealthyTrees; }
    public void setUnhealthyTrees(long unhealthyTrees) { this.unhealthyTrees = unhealthyTrees; }

    public long getUnknownTrees() { return unknownTrees; }
    public void setUnknownTrees(long unknownTrees) { this.unknownTrees = unknownTrees; }

    public long getSurvivedTrees() { return survivedTrees; }
    public void setSurvivedTrees(long survivedTrees) { this.survivedTrees = survivedTrees; }

    public long getAtRiskTrees() { return atRiskTrees; }
    public void setAtRiskTrees(long atRiskTrees) { this.atRiskTrees = atRiskTrees; }

    public long getDeadTrees() { return deadTrees; }
    public void setDeadTrees(long deadTrees) { this.deadTrees = deadTrees; }

    public double getSurvivalPercentage() { return survivalPercentage; }
    public void setSurvivalPercentage(double survivalPercentage) { this.survivalPercentage = survivalPercentage; }

    public List<MonitoringResponse> getRecentMonitoringUpdates() { return recentMonitoringUpdates; }
    public void setRecentMonitoringUpdates(List<MonitoringResponse> recentMonitoringUpdates) { this.recentMonitoringUpdates = recentMonitoringUpdates; }

    public List<RecommendationResponse> getRecentRecommendations() { return recentRecommendations; }
    public void setRecentRecommendations(List<RecommendationResponse> recentRecommendations) { this.recentRecommendations = recentRecommendations; }

    public List<NotificationResponse> getRecentNotifications() { return recentNotifications; }
    public void setRecentNotifications(List<NotificationResponse> recentNotifications) { this.recentNotifications = recentNotifications; }

    public List<TreeResponse> getTrees() { return trees; }
    public void setTrees(List<TreeResponse> trees) { this.trees = trees; }
}
