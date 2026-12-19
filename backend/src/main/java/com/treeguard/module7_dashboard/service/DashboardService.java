package com.treeguard.module7_dashboard.service;

import com.treeguard.module1_auth.entity.Role;
import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import com.treeguard.module3_caretakers.repository.CaretakerAssignmentRepository;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module5_growth.dto.MonitoringResponse;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import com.treeguard.module5_growth.repository.MonitoringRecordRepository;
import com.treeguard.module6_recommendations.dto.NotificationResponse;
import com.treeguard.module6_recommendations.dto.RecommendationResponse;
import com.treeguard.module6_recommendations.entity.Priority;
import com.treeguard.module6_recommendations.entity.Recommendation;
import com.treeguard.module6_recommendations.repository.NotificationRepository;
import com.treeguard.module6_recommendations.repository.RecommendationRepository;
import com.treeguard.module7_dashboard.dto.AdminDashboardDto;
import com.treeguard.module7_dashboard.dto.CaretakerDashboardDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CaretakerAssignmentRepository assignmentRepository;

    @Autowired
    private HealthRecordRepository healthRecordRepository;

    @Autowired
    private MonitoringRecordRepository monitoringRecordRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    public AdminDashboardDto getAdminDashboard() {
        AdminDashboardDto dto = new AdminDashboardDto();

        List<Tree> allTrees = treeRepository.findAll();
        dto.setTotalTrees(allTrees.size());
        dto.setTotalCaretakers(userRepository.countByRole(Role.CARETAKER));
        dto.setTotalMonitoringUpdates(monitoringRecordRepository.count());
        dto.setTotalRecommendations(recommendationRepository.count());
        dto.setUrgentAlerts(notificationRepository.countByPriority(Priority.URGENT));

        long healthyCount = 0;
        long stressedCount = 0;
        long unhealthyCount = 0;
        long unknownCount = 0;
        long survivedCount = 0;
        long atRiskCount = 0;
        long deadCount = 0;

        List<TreeResponse> treeResponses = new ArrayList<>();

        for (Tree t : allTrees) {
            TreeResponse tr = TreeResponse.fromEntity(t);

            // Fetch latest monitoring or health record
            Optional<MonitoringRecord> mrOpt = monitoringRecordRepository.findFirstByTreeOrderByRecordedDateDesc(t);
            Optional<HealthRecord> hrOpt = healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(t);
            Optional<Recommendation> recOpt = recommendationRepository.findFirstByTreeOrderByGeneratedAtDesc(t);
            Optional<CaretakerAssignment> assignOpt = assignmentRepository.findFirstByTreeAndActiveTrue(t);

            if (assignOpt.isPresent()) {
                tr.setAssignedCaretakerName(assignOpt.get().getUser().getFullName());
                tr.setAssignedCaretakerId(assignOpt.get().getUser().getId());
            }

            if (recOpt.isPresent()) {
                tr.setLatestRecommendation(recOpt.get().getRecommendationText());
                tr.setLatestRecommendationPriority(recOpt.get().getPriority().name());
            }

            if (mrOpt.isPresent()) {
                MonitoringRecord mr = mrOpt.get();
                tr.setLatestHealthStatus(mr.getHealthStatus().name());
                tr.setLatestSurvivalStatus(mr.getSurvivalStatus().name());

                if (mr.getHealthStatus() == HealthStatus.HEALTHY) healthyCount++;
                else if (mr.getHealthStatus() == HealthStatus.STRESSED) stressedCount++;
                else if (mr.getHealthStatus() == HealthStatus.UNHEALTHY) unhealthyCount++;
                else if (mr.getHealthStatus() == HealthStatus.DEAD) deadCount++;
                else if (mr.getHealthStatus() == HealthStatus.UNKNOWN) unknownCount++;

                if (mr.getSurvivalStatus() == SurvivalStatus.SURVIVED) survivedCount++;
                else if (mr.getSurvivalStatus() == SurvivalStatus.AT_RISK) atRiskCount++;
                else if (mr.getSurvivalStatus() == SurvivalStatus.DEAD) deadCount++;
            } else if (hrOpt.isPresent()) {
                HealthRecord hr = hrOpt.get();
                tr.setLatestHealthStatus(hr.getPredictedHealth().name());
                tr.setLatestSurvivalStatus(hr.getPredictedHealth() == HealthStatus.HEALTHY ? "SURVIVED" :
                        hr.getPredictedHealth() == HealthStatus.DEAD ? "DEAD" :
                                hr.getPredictedHealth() == HealthStatus.UNKNOWN ? "UNKNOWN" : "AT_RISK");

                if (hr.getPredictedHealth() == HealthStatus.HEALTHY) {
                    healthyCount++;
                    survivedCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.STRESSED) {
                    stressedCount++;
                    atRiskCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.DEAD) {
                    deadCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.UNHEALTHY) {
                    unhealthyCount++;
                    atRiskCount++;
                } else {
                    unknownCount++;
                }
            } else {
                unknownCount++;
                tr.setLatestHealthStatus("UNKNOWN");
                tr.setLatestSurvivalStatus("UNKNOWN");
            }

            treeResponses.add(tr);
        }

        dto.setHealthyTrees(healthyCount);
        dto.setStressedTrees(stressedCount);
        dto.setUnhealthyTrees(unhealthyCount);
        dto.setUnknownTrees(unknownCount);

        dto.setSurvivedTrees(survivedCount);
        dto.setAtRiskTrees(atRiskCount);
        dto.setDeadTrees(deadCount);

        long totalEval = survivedCount + atRiskCount + deadCount;
        double survPct = totalEval > 0 ? ((double) survivedCount / totalEval) * 100.0 : 0.0;
        dto.setSurvivalPercentage(Math.round(survPct * 10.0) / 10.0);

        dto.setRecentMonitoringUpdates(
                monitoringRecordRepository.findTop10ByOrderByRecordedDateDesc().stream()
                        .map(MonitoringResponse::fromEntity)
                        .collect(Collectors.toList())
        );

        dto.setRecentRecommendations(
                recommendationRepository.findTop10ByOrderByGeneratedAtDesc().stream()
                        .map(RecommendationResponse::fromEntity)
                        .collect(Collectors.toList())
        );

        dto.setRecentNotifications(
                notificationRepository.findTop10ByOrderByCreatedAtDesc().stream()
                        .map(NotificationResponse::fromEntity)
                        .collect(Collectors.toList())
        );

        dto.setTrees(treeResponses);

        return dto;
    }

    public CaretakerDashboardDto getCaretakerDashboard(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        CaretakerDashboardDto dto = new CaretakerDashboardDto();

        List<CaretakerAssignment> assignments = assignmentRepository.findByUserAndActiveTrue(user);
        List<Tree> assignedTreeList = assignments.stream().map(CaretakerAssignment::getTree).collect(Collectors.toList());

        dto.setAssignedTreesCount(assignedTreeList.size());
        dto.setUnreadNotificationsCount(notificationRepository.countByRecipientAndReadFalse(user));

        long healthyCount = 0;
        long stressedCount = 0;
        long unhealthyCount = 0;
        long unknownCount = 0;
        long survivedCount = 0;
        long atRiskCount = 0;
        long deadCount = 0;
        long updateCount = 0;

        List<TreeResponse> treeResponses = new ArrayList<>();
        List<MonitoringResponse> recentUpdates = new ArrayList<>();
        List<RecommendationResponse> recentRecs = new ArrayList<>();

        for (Tree t : assignedTreeList) {
            TreeResponse tr = TreeResponse.fromEntity(t);
            tr.setAssignedCaretakerName(user.getFullName());
            tr.setAssignedCaretakerId(user.getId());

            List<MonitoringRecord> monList = monitoringRecordRepository.findByTreeOrderByRecordedDateDesc(t);
            updateCount += monList.size();
            if (!monList.isEmpty()) {
                recentUpdates.add(MonitoringResponse.fromEntity(monList.get(0)));
            }

            Optional<MonitoringRecord> mrOpt = monList.isEmpty() ? Optional.empty() : Optional.of(monList.get(0));
            Optional<HealthRecord> hrOpt = healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(t);
            Optional<Recommendation> recOpt = recommendationRepository.findFirstByTreeOrderByGeneratedAtDesc(t);

            if (recOpt.isPresent()) {
                tr.setLatestRecommendation(recOpt.get().getRecommendationText());
                tr.setLatestRecommendationPriority(recOpt.get().getPriority().name());
                recentRecs.add(RecommendationResponse.fromEntity(recOpt.get()));
            }

            if (mrOpt.isPresent()) {
                MonitoringRecord mr = mrOpt.get();
                tr.setLatestHealthStatus(mr.getHealthStatus().name());
                tr.setLatestSurvivalStatus(mr.getSurvivalStatus().name());

                if (mr.getHealthStatus() == HealthStatus.HEALTHY) healthyCount++;
                else if (mr.getHealthStatus() == HealthStatus.STRESSED) stressedCount++;
                else if (mr.getHealthStatus() == HealthStatus.UNHEALTHY) unhealthyCount++;
                else if (mr.getHealthStatus() == HealthStatus.DEAD) deadCount++;
                else if (mr.getHealthStatus() == HealthStatus.UNKNOWN) unknownCount++;

                if (mr.getSurvivalStatus() == SurvivalStatus.SURVIVED) survivedCount++;
                else if (mr.getSurvivalStatus() == SurvivalStatus.AT_RISK) atRiskCount++;
                else if (mr.getSurvivalStatus() == SurvivalStatus.DEAD) deadCount++;
            } else if (hrOpt.isPresent()) {
                HealthRecord hr = hrOpt.get();
                tr.setLatestHealthStatus(hr.getPredictedHealth().name());
                tr.setLatestSurvivalStatus(hr.getPredictedHealth() == HealthStatus.HEALTHY ? "SURVIVED" :
                        hr.getPredictedHealth() == HealthStatus.DEAD ? "DEAD" :
                                hr.getPredictedHealth() == HealthStatus.UNKNOWN ? "UNKNOWN" : "AT_RISK");

                if (hr.getPredictedHealth() == HealthStatus.HEALTHY) {
                    healthyCount++;
                    survivedCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.STRESSED) {
                    stressedCount++;
                    atRiskCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.DEAD) {
                    deadCount++;
                } else if (hr.getPredictedHealth() == HealthStatus.UNHEALTHY) {
                    unhealthyCount++;
                    atRiskCount++;
                } else {
                    unknownCount++;
                }
            } else {
                unknownCount++;
                tr.setLatestHealthStatus("UNKNOWN");
                tr.setLatestSurvivalStatus("UNKNOWN");
            }

            treeResponses.add(tr);
        }

        dto.setMonitoringUpdatesCount(updateCount);
        dto.setRecommendationsCount(recentRecs.size());

        dto.setHealthyTrees(healthyCount);
        dto.setStressedTrees(stressedCount);
        dto.setUnhealthyTrees(unhealthyCount);
        dto.setUnknownTrees(unknownCount);

        dto.setSurvivedTrees(survivedCount);
        dto.setAtRiskTrees(atRiskCount);
        dto.setDeadTrees(deadCount);

        long totalEval = survivedCount + atRiskCount + deadCount;
        double survPct = totalEval > 0 ? ((double) survivedCount / totalEval) * 100.0 : 0.0;
        dto.setSurvivalPercentage(Math.round(survPct * 10.0) / 10.0);

        dto.setRecentMonitoringUpdates(recentUpdates);
        dto.setRecentRecommendations(recentRecs);
        dto.setRecentNotifications(
                notificationRepository.findByRecipientOrderByCreatedAtDesc(user).stream()
                        .limit(10)
                        .map(NotificationResponse::fromEntity)
                        .collect(Collectors.toList())
        );

        dto.setAssignedTrees(treeResponses);

        return dto;
    }
}
