package com.treeguard.module7_dashboard.dto;

import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module5_growth.dto.MonitoringResponse;
import com.treeguard.module6_recommendations.dto.NotificationResponse;
import com.treeguard.module6_recommendations.dto.RecommendationResponse;

import java.util.List;

public class CaretakerDashboardDto {
    private long assignedTreesCount;
    private long monitoringUpdatesCount;
    private long recommendationsCount;
    private long unreadNotificationsCount;

    // Health
    private long healthyTrees;
    private long stressedTrees;
    private long unhealthyTrees;
    private long unknownTrees;

    // Survival
    private long survivedTrees;
    private long atRiskTrees;
    private long deadTrees;
    private double survivalPercentage;

    // Summaries
    private List<MonitoringResponse> recentMonitoringUpdates;
    private List<RecommendationResponse> recentRecommendations;
    private List<NotificationResponse> recentNotifications;
    private List<TreeResponse> assignedTrees;

    public long getAssignedTreesCount() { return assignedTreesCount; }
    public void setAssignedTreesCount(long assignedTreesCount) { this.assignedTreesCount = assignedTreesCount; }

    public long getMonitoringUpdatesCount() { return monitoringUpdatesCount; }
    public void setMonitoringUpdatesCount(long monitoringUpdatesCount) { this.monitoringUpdatesCount = monitoringUpdatesCount; }

    public long getRecommendationsCount() { return recommendationsCount; }
    public void setRecommendationsCount(long recommendationsCount) { this.recommendationsCount = recommendationsCount; }

    public long getUnreadNotificationsCount() { return unreadNotificationsCount; }
    public void setUnreadNotificationsCount(long unreadNotificationsCount) { this.unreadNotificationsCount = unreadNotificationsCount; }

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

    public List<TreeResponse> getAssignedTrees() { return assignedTrees; }
    public void setAssignedTrees(List<TreeResponse> assignedTrees) { this.assignedTrees = assignedTrees; }
}
