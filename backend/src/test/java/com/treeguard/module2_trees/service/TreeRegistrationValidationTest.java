package com.treeguard.module2_trees.service;

import com.treeguard.module2_trees.dto.TreeRequest;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module4_health.service.AiVisionClient;
import com.treeguard.module4_health.service.HealthService;
import com.treeguard.module6_recommendations.service.RuleBasedRecommendationEngine;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TreeRegistrationValidationTest {

    @Mock
    private TreeRepository treeRepository;

    @Mock
    private QrCodeService qrCodeService;

    @Mock
    private HealthService healthService;

    @Mock
    private RuleBasedRecommendationEngine recommendationEngine;

    @Mock
    private AiVisionClient aiVisionClient;

    @InjectMocks
    private TreeService treeService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(treeService, "frontendUrl", "http://192.168.1.100:5173");
        ReflectionTestUtils.setField(treeService, "frontendPort", 5173);
    }

    @Test
    void rejectsNonPlantPhotoAndDoesNotCreateTreeRecordOrQrCode() throws Exception {
        MockMultipartFile nonPlantFile = new MockMultipartFile(
                "photo", "human_or_car.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
        );

        AiVisionClient.AiScanResult nonPlantScan = new AiVisionClient.AiScanResult();
        nonPlantScan.setSuccess(false);
        nonPlantScan.setPlant(false);
        nonPlantScan.setError(AiVisionClient.REJECTION_MESSAGE);
        when(aiVisionClient.fullScan(any(MockMultipartFile.class))).thenReturn(nonPlantScan);

        TreeRequest request = new TreeRequest();
        request.setLocationAddress("Botanical Garden");

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                treeService.registerTreeWithInitialPhoto(request, nonPlantFile, "admin")
        );

        assertEquals(AiVisionClient.REJECTION_MESSAGE, ex.getMessage());

        // Verify that tree was never saved, QR was never generated, and health analysis was never called
        verify(treeRepository, never()).save(any(Tree.class));
        verify(qrCodeService, never()).generateQrBase64(anyString(), anyInt(), anyInt());
        verify(qrCodeService, never()).generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt());
        verify(healthService, never()).analyzeAndSaveTreeHealth(anyLong(), any(), anyString(), anyString(), any());
        verify(recommendationEngine, never()).generateRecommendation(anyLong());
    }

    @Test
    void rejectsFacePhotoBeforeCreatingAnyTreeRecordOrQrCode() throws Exception {
        BufferedImage face = new BufferedImage(300, 300, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = face.createGraphics();
        graphics.setColor(Color.WHITE);
        graphics.fillRect(0, 0, 300, 300);
        graphics.setColor(new Color(225, 175, 140));
        graphics.fillOval(80, 30, 140, 190);
        graphics.setColor(Color.BLACK);
        graphics.fillOval(115, 100, 14, 10);
        graphics.fillOval(170, 100, 14, 10);
        graphics.fillOval(140, 155, 20, 8);
        graphics.dispose();

        ByteArrayOutputStream imageBytes = new ByteArrayOutputStream();
        assertTrue(ImageIO.write(face, "jpg", imageBytes));
        MockMultipartFile facePhoto = new MockMultipartFile(
                "photo", "face.jpg", "image/jpeg", imageBytes.toByteArray()
        );
        AiVisionClient.AiScanResult nonPlantScan = new AiVisionClient.AiScanResult();
        nonPlantScan.setSuccess(false);
        nonPlantScan.setPlant(false);
        nonPlantScan.setError(AiVisionClient.REJECTION_MESSAGE);
        when(aiVisionClient.fullScan(facePhoto)).thenReturn(nonPlantScan);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                treeService.registerTreeWithInitialPhoto(new TreeRequest(), facePhoto, "admin")
        );

        assertEquals(AiVisionClient.REJECTION_MESSAGE, ex.getMessage());
        verify(treeRepository, never()).save(any(Tree.class));
        verify(qrCodeService, never()).generateQrBase64(anyString(), anyInt(), anyInt());
        verify(qrCodeService, never()).generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt());
        verify(healthService, never()).analyzeAndSaveTreeHealth(anyLong(), any(), anyString(), anyString(), any());
        verify(recommendationEngine, never()).generateRecommendation(anyLong());
    }

    @Test
    void acceptsValidPlantPhotoAndCompletesFullRegistration() throws Exception {
        MockMultipartFile plantFile = new MockMultipartFile(
                "photo", "neem_leaf.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
        );

        AiVisionClient.AiScanResult plantScan = new AiVisionClient.AiScanResult();
        plantScan.setSuccess(true);
        plantScan.setPlant(true);
        AiVisionClient.SpeciesInfo species = new AiVisionClient.SpeciesInfo();
        species.setName("Neem");
        species.setConfidence(95.0);
        plantScan.setSpecies(species);
        when(aiVisionClient.fullScan(any(MockMultipartFile.class))).thenReturn(plantScan);

        when(treeRepository.existsByTreeCode(anyString())).thenReturn(false);
        when(qrCodeService.generateQrBase64(anyString(), anyInt(), anyInt())).thenReturn("data:image/png;base64,mockqr");
        when(qrCodeService.generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt())).thenReturn("/uploads/qrcodes/mock.png");

        Tree savedTree = new Tree();
        savedTree.setId(42L);
        savedTree.setTreeCode("TREE-12345678");
        savedTree.setTreeName("Neem Sapling");
        savedTree.setSpecies("Neem");
        when(treeRepository.save(any(Tree.class))).thenReturn(savedTree);

        HealthRecord healthRecord = new HealthRecord();
        healthRecord.setId(10L);
        healthRecord.setTree(savedTree);
        healthRecord.setPredictedHealth(HealthStatus.HEALTHY);
        when(healthService.analyzeAndSaveTreeHealth(
                eq(42L), eq(plantFile), anyString(), eq("admin"), eq(plantScan), isNull(), isNull()))
                .thenReturn(healthRecord);

        TreeRequest request = new TreeRequest();
        request.setLocationAddress("Botanical Garden");
        request.setSpecies("Mango");
        request.setTreeName("Mango Sapling");
        request.setAgeInMonths(18);

        TreeService.TreeRegistrationResult result =
                treeService.registerTreeWithInitialPhoto(request, plantFile, "admin");

        assertNotNull(result);
        assertNotNull(result.getTree());
        assertEquals("TREE-12345678", result.getTree().getTreeCode());
        assertEquals(HealthStatus.HEALTHY, result.getBaselineHealth().getPredictedHealth());
        var capturedTree = org.mockito.ArgumentCaptor.forClass(Tree.class);
        verify(treeRepository).save(capturedTree.capture());
        assertEquals("Mango", capturedTree.getValue().getSpecies());
        assertEquals("Mango Sapling", capturedTree.getValue().getTreeName());
        assertEquals(18, capturedTree.getValue().getAgeInMonths());

        verify(qrCodeService, times(1)).generateQrBase64(anyString(), anyInt(), anyInt());
        verify(qrCodeService, times(1)).generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt());
        verify(healthService, times(1)).analyzeAndSaveTreeHealth(
                eq(42L), eq(plantFile), anyString(), eq("admin"), eq(plantScan), isNull(), isNull());
        verify(recommendationEngine, times(1)).generateRecommendation(eq(42L));
    }

    @Test
    void rejectsUncertainPredictionAndDoesNotRegisterTree() throws Exception {
        MockMultipartFile plantFile = new MockMultipartFile(
                "photo", "uncertain_leaf.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
        );

        AiVisionClient.AiScanResult plantScan = new AiVisionClient.AiScanResult();
        plantScan.setSuccess(true);
        plantScan.setPlant(true);
        when(aiVisionClient.fullScan(any(MockMultipartFile.class))).thenReturn(plantScan);

        doThrow(new IllegalArgumentException("Uncertain predictions cannot be registered. Confidence must be at least 60%."))
                .when(healthService).validateTeachableMachinePrediction("Healthy", 0.52);

        TreeRequest request = new TreeRequest();
        request.setLocationAddress("Botanical Garden");

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                treeService.registerTreeWithInitialPhoto(request, plantFile, "admin", "Healthy", 0.52)
        );

        assertTrue(ex.getMessage().contains("Uncertain predictions cannot be registered"));

        verify(treeRepository, never()).save(any(Tree.class));
        verify(qrCodeService, never()).generateQrBase64(anyString(), anyInt(), anyInt());
        verify(qrCodeService, never()).generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt());
        verify(healthService, never()).analyzeAndSaveTreeHealth(anyLong(), any(), anyString(), anyString(), any(), any(), any());
    }

    @Test
    void acceptsConfidentPredictionAndCompletesRegistration() throws Exception {
        MockMultipartFile plantFile = new MockMultipartFile(
                "photo", "confident_leaf.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
        );

        AiVisionClient.AiScanResult plantScan = new AiVisionClient.AiScanResult();
        plantScan.setSuccess(true);
        plantScan.setPlant(true);
        when(aiVisionClient.fullScan(any(MockMultipartFile.class))).thenReturn(plantScan);

        when(treeRepository.existsByTreeCode(anyString())).thenReturn(false);
        when(qrCodeService.generateQrBase64(anyString(), anyInt(), anyInt())).thenReturn("data:image/png;base64,mockqr");
        when(qrCodeService.generateAndSaveQrImage(anyString(), anyString(), anyInt(), anyInt())).thenReturn("/uploads/qrcodes/mock.png");

        Tree savedTree = new Tree();
        savedTree.setId(101L);
        savedTree.setTreeCode("TREE-CONFIDENT");
        savedTree.setTreeName("Neem Sapling");
        savedTree.setSpecies("Neem");
        when(treeRepository.save(any(Tree.class))).thenReturn(savedTree);

        HealthRecord healthRecord = new HealthRecord();
        healthRecord.setId(202L);
        healthRecord.setTree(savedTree);
        healthRecord.setPredictedHealth(HealthStatus.HEALTHY);
        when(healthService.analyzeAndSaveTreeHealth(
                eq(101L), eq(plantFile), anyString(), eq("admin"), eq(plantScan), eq("Healthy"), eq(0.95)))
                .thenReturn(healthRecord);

        TreeRequest request = new TreeRequest();
        request.setSpecies("Neem");

        TreeService.TreeRegistrationResult result =
                treeService.registerTreeWithInitialPhoto(request, plantFile, "admin", "Healthy", 0.95);

        assertNotNull(result);
        assertEquals("TREE-CONFIDENT", result.getTree().getTreeCode());
        verify(treeRepository).save(any(Tree.class));
        verify(healthService).analyzeAndSaveTreeHealth(
                eq(101L), eq(plantFile), anyString(), eq("admin"), eq(plantScan), eq("Healthy"), eq(0.95));
    }
}
