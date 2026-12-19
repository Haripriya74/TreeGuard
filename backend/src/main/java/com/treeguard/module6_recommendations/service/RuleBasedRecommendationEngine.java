package com.treeguard.module6_recommendations.service;

import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import com.treeguard.module5_growth.repository.MonitoringRecordRepository;
import com.treeguard.module6_recommendations.entity.Priority;
import com.treeguard.module6_recommendations.entity.Recommendation;
import com.treeguard.module6_recommendations.repository.RecommendationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

@Service
public class RuleBasedRecommendationEngine {

    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private HealthRecordRepository healthRecordRepository;

    @Autowired
    private MonitoringRecordRepository monitoringRecordRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Deterministic Rule-Based Recommendation Algorithm.
     * Evaluates latest Health, Survival, and Inspection Recency.
     * Selects the highest priority recommendation (URGENT > HIGH > NORMAL).
     */
    public Recommendation generateRecommendation(Long treeId) {
        Tree tree = treeRepository.findById(treeId)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with id: " + treeId));

        Optional<MonitoringRecord> latestMonitoring = monitoringRecordRepository.findFirstByTreeOrderByRecordedDateDesc(tree);
        Optional<HealthRecord> latestHealth = healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(tree);

        HealthStatus healthStatus = null;
        SurvivalStatus survivalStatus = null;
        LocalDateTime lastUpdateDate = null;

        if (latestMonitoring.isPresent()) {
            MonitoringRecord mr = latestMonitoring.get();
            healthStatus = mr.getHealthStatus();
            survivalStatus = mr.getSurvivalStatus();
            lastUpdateDate = mr.getRecordedDate();
        } else if (latestHealth.isPresent()) {
            HealthRecord hr = latestHealth.get();
            healthStatus = hr.getPredictedHealth();
            survivalStatus = switch (healthStatus) {
                case HEALTHY -> SurvivalStatus.SURVIVED;
                case STRESSED, UNHEALTHY -> SurvivalStatus.AT_RISK;
                case DEAD -> SurvivalStatus.DEAD;
                case UNKNOWN -> null;
            };
            lastUpdateDate = hr.getInspectedAt();
        }

        // List candidate recommendation rules
        List<CandidateRule> candidates = new ArrayList<>();

        // Rule 1: No recent monitoring (> 14 days or never monitored)
        if (lastUpdateDate == null || ChronoUnit.DAYS.between(lastUpdateDate, LocalDateTime.now()) > 14) {
            candidates.add(new CandidateRule(
                    "OVERDUE_MONITORING",
                    "Monitoring update is overdue. Please inspect the tree and upload a new update.",
                    Priority.HIGH
            ));
        }

        // Rule 2: Survival Status checks
        if (survivalStatus == SurvivalStatus.DEAD || healthStatus == HealthStatus.DEAD) {
            candidates.add(new CandidateRule(
                    "SURVIVAL_DEAD",
                    "Tree replacement or replanting is recommended.",
                    Priority.URGENT
            ));
        } else if (survivalStatus == SurvivalStatus.AT_RISK) {
            candidates.add(new CandidateRule(
                    "SURVIVAL_AT_RISK",
                    "Urgent caretaker attention is required to improve tree survival.",
                    Priority.URGENT
            ));
        }

        // Rule 3: Health Status checks
        if (healthStatus == HealthStatus.UNHEALTHY) {
            candidates.add(new CandidateRule(
                    "HEALTH_UNHEALTHY",
                    "Immediate tree maintenance and health inspection is recommended.",
                    Priority.URGENT
            ));
        } else if (healthStatus == HealthStatus.STRESSED) {
            candidates.add(new CandidateRule(
                    "HEALTH_STRESSED",
                    "Increase watering and monitor the tree more frequently.",
                    Priority.HIGH
            ));
        } else if (healthStatus == HealthStatus.HEALTHY && survivalStatus == SurvivalStatus.SURVIVED) {
            candidates.add(new CandidateRule(
                    "HEALTH_HEALTHY",
                    "Continue regular watering and maintenance.",
                    Priority.NORMAL
            ));
        }

        // Fallback if no rules matched (e.g. newly planted)
        if (candidates.isEmpty()) {
            candidates.add(new CandidateRule(
                    "INITIAL_CARE",
                    "Continue regular watering and initial sapling maintenance.",
                    Priority.NORMAL
            ));
        }

        // Select highest priority candidate (URGENT > HIGH > NORMAL)
        CandidateRule chosen = candidates.stream()
                .min((r1, r2) -> Integer.compare(priorityRank(r1.priority), priorityRank(r2.priority)))
                .orElse(candidates.get(0));

        // Deactivate previous recommendations for this tree
        recommendationRepository.findByTreeOrderByGeneratedAtDesc(tree).forEach(r -> {
            r.setActive(false);
            recommendationRepository.save(r);
        });

        Recommendation recommendation = new Recommendation(
                tree,
                chosen.ruleName,
                chosen.text,
                fertilizerRecommendationFor(healthStatus, tree.getSpecies()),
                chosen.priority
        );
        Recommendation saved = recommendationRepository.save(recommendation);

        // Dispatch alert notification if Priority is HIGH or URGENT
        if (saved.getPriority() == Priority.HIGH || saved.getPriority() == Priority.URGENT) {
            notificationService.sendAlertForTree(tree, saved.getRecommendationText(), saved.getPriority());
        }

        return saved;
    }

    static String fertilizerRecommendationFor(HealthStatus healthStatus, String species) {
        String normalizedSpecies = species == null ? "" : species.trim().toLowerCase(Locale.ROOT);
        String speciesLabel = species == null || species.isBlank()
                || "unable to determine".equalsIgnoreCase(species)
                || "unknown species".equalsIgnoreCase(species)
                ? "this plant"
                : species.trim();
        boolean fruiting = containsAny(normalizedSpecies, Set.of(
                "mango", "tamarind", "jackfruit", "guava", "jamun", "coconut", "papaya",
                "amla", "pomegranate", "lemon", "apple", "coffee", "tea", "cashew",
                "curry leaf", "bael"
        ));
        boolean palm = containsAny(normalizedSpecies, Set.of("coconut", "areca palm"));
        boolean flowering = containsAny(normalizedSpecies, Set.of(
                "gulmohar", "hibiscus", "bougainvillea", "jacaranda", "champa",
                "palash", "pride of india", "copperpod", "laburnum"
        ));

        if (healthStatus == null || healthStatus == HealthStatus.UNKNOWN) {
            return formatFertilizerGuidance(
                    "Pending Botanical Assessment",
                    "Health prediction is unavailable; prevent unintended root burn or nutrient lockout.",
                    "Health prediction is unavailable for " + speciesLabel
                            + "; do not apply fertilizer until the plant has been assessed."
            );
        }

        return switch (healthStatus) {
            case HEALTHY -> healthyPlantGuidance(speciesLabel, fruiting, palm, flowering);
            case STRESSED -> formatFertilizerGuidance(
                    "None (Hydration & Organic Mulch - Avoid Chemical Fertilizers)",
                    "Alleviate environmental or moisture stress without chemical stress on tender root tips.",
                    "For " + speciesLabel
                            + ", correct watering or other visible stress first; avoid fertilizer until the plant begins to recover. Maintain 5cm organic mulch around the drip line."
            );
            case UNHEALTHY -> formatFertilizerGuidance(
                    "Trichoderma-Enriched Neem Cake & Chelated Micronutrients",
                    "Suppress fungal pathogens, rejuvenate stressed root hairs, and stimulate systemic plant defense.",
                    "For " + speciesLabel
                            + ", diagnose the health issue and soil condition before applying any soil-test-guided fertilizer. Remove diseased leaves and incorporate 150g bio-neem cake into the root zone."
            );
            case DEAD -> formatFertilizerGuidance(
                    "None (Replanting Recommended)",
                    "Conserve soil nutrients; fertilizer cannot revive dead tissue.",
                    "Do not fertilize " + speciesLabel
                            + "; confirm the plant is viable, as fertilizer cannot revive dead tissue. Replace with a healthy sapling as recommended."
            );
            case UNKNOWN -> throw new IllegalStateException("UNKNOWN health status should be handled above.");
        };
    }

    private static String healthyPlantGuidance(
            String species,
            boolean fruiting,
            boolean palm,
            boolean flowering) {
        if (palm) {
            return formatFertilizerGuidance(
                    "Palm-Specific Slow-Release NPK (8-2-12 + 4Mg & Micronutrients)",
                    "Prevent potassium deficiency, strengthen trunk vascular system, and sustain healthy frond development.",
                    "For healthy " + species
                            + ", use a palm-appropriate slow-release fertilizer with potassium only when a soil test or local guidance indicates a need. Apply 250g in circular trench 50cm from base."
            );
        }
        if (fruiting) {
            return formatFertilizerGuidance(
                    "Organic Compost & Fruiting-Plant Fertilizer (Bio-NPK 10-26-26 + Bone Meal)",
                    "Promote flower retention, root vigor, and fruit bud development without excess nitrogen shoot burn.",
                    "For healthy " + species
                            + ", use a fruiting-plant fertilizer during active growth only as indicated by a soil test; avoid excess nitrogen. Apply 250g around the drip line once every 3-4 weeks and water well."
            );
        }
        if (flowering) {
            return formatFertilizerGuidance(
                    "Low-to-Moderate Nitrogen Flowering-Plant Fertilizer (NPK 5-15-10 + Potash)",
                    "Stimulate prolific flower buds, vibrant bloom color, and strong branch structure.",
                    "For healthy " + species
                            + ", use a low-to-moderate nitrogen flowering-plant fertilizer during active growth only if soil testing indicates a need. Blend 150g lightly into topsoil around canopy perimeter."
            );
        }
        return formatFertilizerGuidance(
                "Well-Rotted Organic Compost & Balanced Slow-Release Fertilizer (NPK 10-10-10)",
                "Support sustained root growth, chlorophyll density, and long-term soil microbial vitality.",
                "For healthy " + species
                        + ", use a soil-test-guided balanced slow-release fertilizer during active growth; avoid overapplication. Broadcast 200g around the drip line once a month and irrigate thoroughly."
        );
    }

    private static String formatFertilizerGuidance(String name, String purpose, String guidance) {
        return "Fertilizer Name: " + name + "\nPurpose: " + purpose + "\nRecommended Application Guidance: " + guidance;
    }

    private static boolean containsAny(String value, Set<String> terms) {
        return terms.stream().anyMatch(value::contains);
    }

    private int priorityRank(Priority p) {
        return switch (p) {
            case URGENT -> 1;
            case HIGH -> 2;
            case NORMAL -> 3;
        };
    }

    private static class CandidateRule {
        String ruleName;
        String text;
        Priority priority;

        CandidateRule(String ruleName, String text, Priority priority) {
            this.ruleName = ruleName;
            this.text = text;
            this.priority = priority;
        }
    }
}
