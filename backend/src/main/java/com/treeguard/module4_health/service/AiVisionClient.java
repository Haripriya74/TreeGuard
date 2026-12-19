package com.treeguard.module4_health.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.*;

@Service
public class AiVisionClient {
    private static final Logger logger = LoggerFactory.getLogger(AiVisionClient.class);
    public static final String REJECTION_MESSAGE = "Object cannot be detected! Please upload a valid tree or leaf image.";
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${treeguard.ai.serviceUrl:http://localhost:5001}")
    private String aiServiceUrl;

    @Value("${treeguard.app.pythonExecutable:python}")
    private String pythonExecutable;

    private RestTemplate createRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(12000);
        return new RestTemplate(factory);
    }

    public AiScanResult fullScan(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "scan.jpg";
            return executeWithFallback(bytes, filename, "full");
        } catch (Exception e) {
            logger.error("Failed to read image bytes for AI scan: {}", e.getMessage());
            AiScanResult errorResult = new AiScanResult();
            errorResult.setSuccess(false);
            errorResult.setPlant(false);
            errorResult.setError("Failed to process image: " + e.getMessage());
            return errorResult;
        }
    }

    public AiScanResult fullScan(File file) {
        try {
            byte[] bytes = Files.readAllBytes(file.toPath());
            return executeWithFallback(bytes, file.getName(), "full");
        } catch (Exception e) {
            logger.error("Failed to read image file for AI scan: {}", e.getMessage());
            AiScanResult errorResult = new AiScanResult();
            errorResult.setSuccess(false);
            errorResult.setPlant(false);
            errorResult.setError("Failed to process image file: " + e.getMessage());
            return errorResult;
        }
    }

    public AiScanResult detectSpecies(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "detect.jpg";
            return executeWithFallback(bytes, filename, "species");
        } catch (Exception e) {
            logger.error("Failed to detect species: {}", e.getMessage());
            AiScanResult errorResult = new AiScanResult();
            errorResult.setSuccess(false);
            errorResult.setPlant(false);
            errorResult.setError("Failed to process image: " + e.getMessage());
            return errorResult;
        }
    }

    private AiScanResult executeWithFallback(byte[] imageBytes, String filename, String action) {
        // Step 1: Attempt HTTP request to local Python AI service
        try {
            RestTemplate restTemplate = createRestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            ByteArrayResource resource = new ByteArrayResource(imageBytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };
            body.add("file", resource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            String endpoint = aiServiceUrl + "/api/ai/full-scan";

            ResponseEntity<String> response = restTemplate.postForEntity(endpoint, requestEntity, String.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return parseAiJsonResponse(response.getBody());
            }
        } catch (Exception httpEx) {
            logger.info("AI HTTP service unreachable at {} ({}); invoking local Python CLI fallback...",
                    aiServiceUrl, httpEx.getMessage());
        }

        // Step 2: Fallback to direct Python CLI invocation
        return executePythonCliFallback(imageBytes, filename, action);
    }

    private AiScanResult executePythonCliFallback(byte[] imageBytes, String filename, String action) {
        Path tempFile = null;
        try {
            String suffix = filename.contains(".") ? filename.substring(filename.lastIndexOf(".")) : ".jpg";
            tempFile = Files.createTempFile("treeguard_ai_", suffix);
            Files.write(tempFile, imageBytes);

            // Locate ai_service/cli_predict.py
            File scriptFile = findCliPredictScript();
            if (scriptFile == null || !scriptFile.exists()) {
                logger.error("cli_predict.py not found in project workspace.");
                AiScanResult res = new AiScanResult();
                res.setSuccess(false);
                res.setPlant(false);
                res.setError(REJECTION_MESSAGE);
                return res;
            }

            ProcessBuilder pb = new ProcessBuilder(
                    pythonExecutable,
                    scriptFile.getAbsolutePath(),
                    "--image", tempFile.toAbsolutePath().toString(),
                    "--action", action
            );
            pb.directory(scriptFile.getParentFile());
            pb.redirectErrorStream(true);

            Process process = pb.start();
            StringBuilder output = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line).append("\n");
                }
            }

            int exitCode = process.waitFor();
            String rawJson = extractJsonFromOutput(output.toString());
            if (rawJson != null) {
                return parseAiJsonResponse(rawJson);
            } else {
                logger.warn("No JSON output from Python CLI (exit code {}): {}", exitCode, output);
                AiScanResult res = new AiScanResult();
                res.setSuccess(false);
                res.setPlant(false);
                res.setError(REJECTION_MESSAGE);
                return res;
            }
        } catch (Exception ex) {
            logger.error("Python CLI execution failed: {}", ex.getMessage());
            AiScanResult res = new AiScanResult();
            res.setSuccess(false);
            res.setPlant(false);
            res.setError(REJECTION_MESSAGE);
            return res;
        } finally {
            if (tempFile != null) {
                try {
                    Files.deleteIfExists(tempFile);
                } catch (IOException ignored) {}
            }
        }
    }

    private File findCliPredictScript() {
        String[] possiblePaths = {
                "./ai_service/cli_predict.py",
                "../ai_service/cli_predict.py",
                "C:/Users/HARIPRIYA/.gemini/antigravity/scratch/treeguard/ai_service/cli_predict.py"
        };
        for (String p : possiblePaths) {
            File f = new File(p);
            if (f.exists()) {
                return f.getAbsoluteFile();
            }
        }
        return null;
    }

    private String extractJsonFromOutput(String output) {
        int firstBrace = output.indexOf('{');
        int lastBrace = output.lastIndexOf('}');
        if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
            return output.substring(firstBrace, lastBrace + 1);
        }
        return null;
    }

    private AiScanResult parseAiJsonResponse(String jsonString) {
        AiScanResult result = new AiScanResult();
        try {
            JsonNode root = objectMapper.readTree(jsonString);
            result.setRawJson(jsonString);

            boolean isPlant = root.path("is_plant").asBoolean(false);
            result.setPlant(isPlant);
            result.setSuccess(root.path("success").asBoolean(isPlant));

            if (!isPlant) {
                String err = root.hasNonNull("error") ? root.path("error").asText() :
                             (root.hasNonNull("message") ? root.path("message").asText() : REJECTION_MESSAGE);
                if (err.isBlank() || "Object cannot be detected. Please upload a clear plant image.".equals(err)) {
                    err = REJECTION_MESSAGE;
                }
                result.setError(err);
                result.setMessage(err);
                return result;
            }

            // Parse Species
            JsonNode spNode = root.path("species");
            if (!spNode.isMissingNode()) {
                SpeciesInfo sp = new SpeciesInfo();
                sp.setName(spNode.path("name").asText("Unable to determine"));
                sp.setScientificName(spNode.path("scientific_name").asText("Inconclusive"));
                sp.setFamily(spNode.path("family").asText(""));
                sp.setConfidence(spNode.path("confidence").asDouble(0.0));
                result.setSpecies(sp);
            }

            // Parse Health
            JsonNode hNode = root.path("health");
            if (!hNode.isMissingNode()) {
                HealthInfo h = new HealthInfo();
                h.setStatus(hNode.path("status").asText("Unable to determine"));
                h.setConfidence(hNode.path("confidence").asDouble(0.0));
                h.setExplanation(hNode.path("explanation").asText(""));
                result.setHealth(h);
            }

            // Parse Features
            JsonNode fNode = root.path("features");
            if (!fNode.isMissingNode()) {
                Map<String, Object> map = new HashMap<>();
                fNode.fields().forEachRemaining(entry -> {
                    if (entry.getValue().isNumber()) {
                        map.put(entry.getKey(), entry.getValue().asDouble());
                    } else {
                        map.put(entry.getKey(), entry.getValue().asText());
                    }
                });
                result.setFeatures(map);
            }

        } catch (Exception e) {
            logger.error("Failed to parse AI JSON response: {}", e.getMessage());
            result.setSuccess(false);
            result.setPlant(false);
            result.setError(REJECTION_MESSAGE);
        }
        return result;
    }

    public static class AiScanResult {
        private boolean success;
        private boolean isPlant;
        private String error;
        private String message;
        private SpeciesInfo species;
        private HealthInfo health;
        private Map<String, Object> features = new HashMap<>();
        private String rawJson;

        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }

        public boolean isPlant() { return isPlant; }
        public void setPlant(boolean plant) { isPlant = plant; }

        public String getError() { return error; }
        public void setError(String error) { this.error = error; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }

        public SpeciesInfo getSpecies() { return species; }
        public void setSpecies(SpeciesInfo species) { this.species = species; }

        public HealthInfo getHealth() { return health; }
        public void setHealth(HealthInfo health) { this.health = health; }

        public Map<String, Object> getFeatures() { return features; }
        public void setFeatures(Map<String, Object> features) { this.features = features; }

        public String getRawJson() { return rawJson; }
        public void setRawJson(String rawJson) { this.rawJson = rawJson; }
    }

    public static class SpeciesInfo {
        private String name;
        private String scientificName;
        private String family;
        private double confidence;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getScientificName() { return scientificName; }
        public void setScientificName(String scientificName) { this.scientificName = scientificName; }

        public String getFamily() { return family; }
        public void setFamily(String family) { this.family = family; }

        public double getConfidence() { return confidence; }
        public void setConfidence(double confidence) { this.confidence = confidence; }
    }

    public static class HealthInfo {
        private String status;
        private double confidence;
        private String explanation;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public double getConfidence() { return confidence; }
        public void setConfidence(double confidence) { this.confidence = confidence; }

        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
    }
}
