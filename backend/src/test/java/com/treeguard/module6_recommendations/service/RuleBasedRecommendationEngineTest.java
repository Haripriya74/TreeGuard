package com.treeguard.module6_recommendations.service;

import com.treeguard.module4_health.entity.HealthStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class RuleBasedRecommendationEngineTest {

    @Test
    void fertilizerGuidanceDependsOnSpeciesAndHealthPrediction() {
        String mangoHealthy = RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.HEALTHY, "Mango");
        String neemHealthy = RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.HEALTHY, "Neem");
        assertTrue(mangoHealthy.contains("fruiting-plant fertilizer"));
        assertTrue(neemHealthy.contains("balanced slow-release fertilizer"));
        assertTrue(!mangoHealthy.equals(neemHealthy));
        assertTrue(RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.STRESSED, "Mango")
                .contains("avoid fertilizer"));
        assertTrue(RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.UNHEALTHY, "Neem")
                .contains("diagnose the health issue"));
        assertTrue(RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.DEAD, "Neem")
                .contains("Do not fertilize"));
        assertTrue(RuleBasedRecommendationEngine.fertilizerRecommendationFor(
                HealthStatus.UNKNOWN, "Mango")
                .contains("prediction is unavailable"));
    }
}
