package com.treeguard.module4_health.service;

import com.treeguard.module4_health.entity.HealthStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HealthModelServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void uncertainAiHealthPredictionIsNotPresentedAsConfident() throws IOException {
        File image = Files.createFile(tempDir.resolve("plant.jpg")).toFile();
        AiVisionClient.AiScanResult scan = new AiVisionClient.AiScanResult();
        scan.setPlant(true);
        AiVisionClient.HealthInfo health = new AiVisionClient.HealthInfo();
        health.setStatus("Unable to determine");
        health.setConfidence(72.0);
        scan.setHealth(health);

        HealthModelService.HealthClassificationResult result =
                new HealthModelService().classifyHealth(image, null, scan);

        assertEquals(HealthStatus.UNKNOWN, result.getStatus());
        assertEquals(0.0, result.getConfidence());
        assertTrue(result.getExplanation().contains("unavailable"));
    }

    @Test
    void knownAiHealthStagesArePreserved() throws IOException {
        File image = Files.createFile(tempDir.resolve("known-plant.jpg")).toFile();
        HealthModelService service = new HealthModelService();

        for (HealthStatus status : new HealthStatus[]{
                HealthStatus.HEALTHY, HealthStatus.STRESSED, HealthStatus.DEAD}) {
            AiVisionClient.AiScanResult scan = new AiVisionClient.AiScanResult();
            scan.setPlant(true);
            AiVisionClient.HealthInfo health = new AiVisionClient.HealthInfo();
            health.setStatus(status.name());
            health.setConfidence(64.0);
            scan.setHealth(health);

            assertEquals(status, service.classifyHealth(image, null, scan).getStatus());
        }
    }

    @Test
    void nonPlantScanStopsBeforeHealthClassification() throws IOException {
        File image = Files.createFile(tempDir.resolve("non-plant.jpg")).toFile();
        AiVisionClient.AiScanResult scan = new AiVisionClient.AiScanResult();
        scan.setPlant(false);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> new HealthModelService().classifyHealth(image, null, scan));
        assertEquals(AiVisionClient.REJECTION_MESSAGE, ex.getMessage());
    }

    @Test
    void teachableMachineClassesMapToPersistedHealthStatuses() {
        HealthModelService service = new HealthModelService();
        HealthModelService.HealthClassificationResult result =
                new HealthModelService.HealthClassificationResult();

        service.applyTeachableMachinePrediction(result, "Healthy", 0.93);
        assertEquals(HealthStatus.HEALTHY, result.getStatus());
        assertEquals(0.93, result.getConfidence());

        service.applyTeachableMachinePrediction(result, "Diseased", 0.81);
        assertEquals(HealthStatus.UNHEALTHY, result.getStatus());
        assertEquals(0.81, result.getConfidence());
    }

    @Test
    void invalidTeachableMachinePredictionsAreRejected() {
        HealthModelService service = new HealthModelService();
        HealthModelService.HealthClassificationResult result =
                new HealthModelService.HealthClassificationResult();

        assertThrows(IllegalArgumentException.class,
                () -> service.applyTeachableMachinePrediction(result, "Unknown", 0.8));
        assertThrows(IllegalArgumentException.class,
                () -> service.applyTeachableMachinePrediction(result, "Healthy", 1.1));
        assertThrows(IllegalArgumentException.class,
                () -> service.applyTeachableMachinePrediction(result, "Diseased", null));
    }

    @Test
    void missingOptionalPredictionPreservesExistingHealthClassification() {
        HealthModelService.HealthClassificationResult result =
                new HealthModelService.HealthClassificationResult();
        result.setStatus(HealthStatus.STRESSED);
        result.setConfidence(0.42);

        new HealthModelService().applyTeachableMachinePrediction(result, null, null);

        assertEquals(HealthStatus.STRESSED, result.getStatus());
        assertEquals(0.42, result.getConfidence());
    }
}
