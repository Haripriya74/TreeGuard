package com.treeguard.module2_trees.service;

import com.treeguard.module2_trees.dto.TreeRequest;
import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import com.treeguard.module3_caretakers.repository.CaretakerAssignmentRepository;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module4_health.service.HealthService;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import com.treeguard.module5_growth.repository.MonitoringRecordRepository;
import com.treeguard.module6_recommendations.entity.Recommendation;
import com.treeguard.module6_recommendations.repository.RecommendationRepository;
import com.treeguard.module6_recommendations.service.RuleBasedRecommendationEngine;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.URI;
import java.io.IOException;
import java.net.SocketException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Enumeration;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TreeService {
    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private QrCodeService qrCodeService;

    @Autowired
    private HealthService healthService;

    @Autowired
    private RuleBasedRecommendationEngine recommendationEngine;

    @Autowired
    private com.treeguard.module4_health.service.AiVisionClient aiVisionClient;

    @Autowired(required = false)
    private CaretakerAssignmentRepository assignmentRepository;

    @Autowired(required = false)
    private HealthRecordRepository healthRecordRepository;

    @Autowired(required = false)
    private MonitoringRecordRepository monitoringRecordRepository;

    @Autowired(required = false)
    private RecommendationRepository recommendationRepository;

    @org.springframework.beans.factory.annotation.Value("${treeguard.app.frontendUrl:}")
    private String frontendUrl;

    @org.springframework.beans.factory.annotation.Value("${treeguard.app.frontendPort:5173}")
    private int frontendPort;

    @Transactional
    private Tree registerTree(TreeRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Tree registration request is required.");
        }
        if (request.getSpecies() != null && request.getSpecies().isBlank()) {
            request.setSpecies(null);
        }

        String uniqueCode;
        do {
            String uuidHex = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
            uniqueCode = "TREE-" + uuidHex;
        } while (treeRepository.existsByTreeCode(uniqueCode));

        String treeName = request.getTreeName();
        String species = request.getSpecies();
        if (treeName == null || treeName.trim().isEmpty()) {
            treeName = species.trim() + " Sapling";
        }

        Tree tree = new Tree();
        tree.setTreeCode(uniqueCode);
        tree.setTreeName(treeName);
        tree.setSpecies(species.trim());
        tree.setPlantingDate(request.getPlantingDate());
        tree.setAgeInMonths(request.getAgeInMonths() != null ? request.getAgeInMonths() : 0);
        tree.setLatitude(request.getLatitude());
        tree.setLongitude(request.getLongitude());
        tree.setLocationAddress(request.getLocationAddress());
        tree.setRegistrationDate(LocalDate.now());
        tree.setStatus("ACTIVE");

        String qrUrl = getFrontendUrl() + "/trees/code/" + uniqueCode;
        String qrBase64 = qrCodeService.generateQrBase64(qrUrl, 300, 300);
        String qrImagePath = qrCodeService.generateAndSaveQrImage(qrUrl, uniqueCode, 300, 300);
        if (qrBase64.isBlank() || qrImagePath.isBlank()) {
            throw new IllegalStateException("Failed to generate the tree QR code.");
        }

        tree.setQrCodeData(qrBase64);
        tree.setQrCodeUrl(qrUrl);
        tree.setQrCodeImagePath(qrImagePath);

        return treeRepository.save(tree);
    }

    @Transactional
    public TreeRegistrationResult registerTreeWithInitialPhoto(TreeRequest request, MultipartFile photo, String username)
            throws Exception {
        return registerTreeWithInitialPhoto(request, photo, username, null, null);
    }

    @Transactional
    public TreeRegistrationResult registerTreeWithInitialPhoto(
            TreeRequest request,
            MultipartFile photo,
            String username,
            String modelClass,
            Double modelConfidence) throws Exception {
        validatePhoto(photo);

        com.treeguard.module4_health.service.AiVisionClient.AiScanResult scanResult = aiVisionClient.fullScan(photo);
        if (!scanResult.isPlant()) {
            String errorMsg = scanResult.getError() != null && !scanResult.getError().isBlank()
                    ? scanResult.getError()
                    : com.treeguard.module4_health.service.AiVisionClient.REJECTION_MESSAGE;
            throw new IllegalArgumentException(errorMsg);
        }

        if (modelClass != null || modelConfidence != null) {
            healthService.validateTeachableMachinePrediction(modelClass, modelConfidence);
        }

        if (request == null) {
            request = new TreeRequest();
        }
        if (request.getPlantingDate() == null) {
            request.setPlantingDate(LocalDate.now());
        }
        if (request.getLatitude() == null) {
            request.setLatitude(12.9716);
        }
        if (request.getLongitude() == null) {
            request.setLongitude(77.5946);
        }

        String detectedSpecies = request.getSpecies();
        if (detectedSpecies == null || detectedSpecies.isBlank()) {
            detectedSpecies = null;
        }
        if (detectedSpecies == null
                && scanResult.getSpecies() != null
                && scanResult.getSpecies().getName() != null
                && !"Unable to determine".equalsIgnoreCase(scanResult.getSpecies().getName().trim())) {
            detectedSpecies = scanResult.getSpecies().getName().trim();
        }

        if (detectedSpecies != null && !detectedSpecies.isEmpty()) {
            request.setSpecies(detectedSpecies);
            if (request.getTreeName() == null || request.getTreeName().isBlank()
                    || "Unidentified Plant".equalsIgnoreCase(request.getTreeName())) {
                request.setTreeName(detectedSpecies + " Sapling");
            }
        } else {
            request.setSpecies("Plant");
            if (request.getTreeName() == null || request.getTreeName().isBlank()
                    || "Unidentified Plant".equalsIgnoreCase(request.getTreeName())) {
                request.setTreeName("Registered Plant");
            }
        }

        Tree tree = registerTree(request);
        HealthRecord baseline = healthService.analyzeAndSaveTreeHealth(tree.getId(), photo,
                "Initial registration baseline photo", username, scanResult, modelClass, modelConfidence);
        recommendationEngine.generateRecommendation(tree.getId());
        return new TreeRegistrationResult(tree, baseline);
    }

    private String getFrontendUrl() {
        if (frontendUrl != null && !frontendUrl.isBlank()) {
            return validateFrontendBaseUrl(frontendUrl);
        }

        try (DatagramSocket socket = new DatagramSocket()) {
            socket.connect(InetAddress.getByName("8.8.8.8"), 10002);
            InetAddress address = socket.getLocalAddress();
            if (address.isAnyLocalAddress() || address.isLoopbackAddress()) {
                throw new IllegalStateException("No LAN address is available for the tree QR code.");
            }
            String host = address.getHostAddress();
            if (address instanceof java.net.Inet6Address) {
                host = "[" + host + "]";
            }
            return validateFrontendBaseUrl("http://" + host + ":" + frontendPort);
        } catch (IOException routeException) {
            try {
                return findLanAddress()
                        .map(address -> validateFrontendBaseUrl(
                                "http://" + address.getHostAddress() + ":" + frontendPort))
                        .orElseThrow(() -> new IllegalStateException(
                                "Unable to determine a LAN address for tree QR codes. "
                                        + "Configure treeguard.app.frontendUrl.",
                                routeException));
            } catch (SocketException interfaceException) {
                interfaceException.addSuppressed(routeException);
                throw new IllegalStateException(
                        "Unable to determine a LAN address for tree QR codes. "
                                + "Configure treeguard.app.frontendUrl.",
                        interfaceException);
            }
        }
    }

    private Optional<Inet4Address> findLanAddress() throws SocketException {
        List<LanAddress> candidates = new ArrayList<>();
        Enumeration<NetworkInterface> interfaces = NetworkInterface.getNetworkInterfaces();
        while (interfaces != null && interfaces.hasMoreElements()) {
            NetworkInterface networkInterface = interfaces.nextElement();
            if (!networkInterface.isUp() || networkInterface.isLoopback()) {
                continue;
            }

            String interfaceName = (networkInterface.getName() + " "
                    + networkInterface.getDisplayName()).toLowerCase(java.util.Locale.ROOT);
            int priority = interfaceName.matches(".*(wi-?fi|wlan|wireless).*")
                    ? 0 : networkInterface.isVirtual() ? 2 : 1;
            Enumeration<InetAddress> addresses = networkInterface.getInetAddresses();
            while (addresses.hasMoreElements()) {
                InetAddress address = addresses.nextElement();
                if (address instanceof Inet4Address ipv4
                        && ipv4.isSiteLocalAddress()
                        && !ipv4.isLinkLocalAddress()) {
                    candidates.add(new LanAddress(ipv4, priority));
                }
            }
        }
        return candidates.stream()
                .min(Comparator.comparingInt(LanAddress::priority))
                .map(LanAddress::address);
    }

    private record LanAddress(Inet4Address address, int priority) {}

    static String validateFrontendBaseUrl(String baseUrl) {
        URI uri;
        try {
            uri = URI.create(baseUrl.trim()).normalize();
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(
                    "TREEGUARD_FRONTEND_URL must be a reachable HTTP or HTTPS frontend URL.", exception);
        }

        String scheme = uri.getScheme();
        String host = uri.getHost();
        String normalizedHost = host == null ? "" : host.replace("[", "").replace("]", "");
        boolean loopback = normalizedHost.equalsIgnoreCase("localhost")
                || normalizedHost.toLowerCase(java.util.Locale.ROOT).endsWith(".localhost")
                || normalizedHost.equals("::")
                || normalizedHost.equals("::1")
                || normalizedHost.equals("0.0.0.0")
                || normalizedHost.matches("127(?:\\.\\d{1,3}){3}");
        if (scheme == null
                || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))
                || host == null
                || uri.getRawUserInfo() != null
                || uri.getRawQuery() != null
                || uri.getRawFragment() != null
                || loopback) {
            throw new IllegalArgumentException(
                    "TREEGUARD_FRONTEND_URL must be a reachable HTTP or HTTPS frontend URL, not localhost.");
        }
        return uri.toString().replaceAll("/+$", "");
    }

    private void validatePhoto(MultipartFile photo) {
        if (photo == null || photo.isEmpty()) {
            throw new IllegalArgumentException("An initial tree photo is required.");
        }
        if (photo.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("Tree photos must be 10 MB or smaller.");
        }
        String contentType = photo.getContentType();
        String filename = photo.getOriginalFilename() != null ? photo.getOriginalFilename().toLowerCase() : "";
        boolean isImageExtension = filename.endsWith(".jpg") || filename.endsWith(".jpeg") || filename.endsWith(".png");
        boolean isImageMime = contentType != null && (contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png") || contentType.equalsIgnoreCase("image/jpg"));
        if (!isImageMime && !isImageExtension) {
            throw new IllegalArgumentException("Only JPG, JPEG, and PNG tree photos are supported.");
        }
    }

    public static class TreeRegistrationResult {
        private final Tree tree;
        private final HealthRecord baselineHealth;

        public TreeRegistrationResult(Tree tree, HealthRecord baselineHealth) {
            this.tree = tree;
            this.baselineHealth = baselineHealth;
        }

        public Tree getTree() { return tree; }
        public HealthRecord getBaselineHealth() { return baselineHealth; }
    }

    public List<Tree> getAllTrees() {
        return treeRepository.findAll();
    }

    public TreeResponse toEnrichedResponse(Tree tree) {
        if (tree == null) return null;
        TreeResponse tr = TreeResponse.fromEntity(tree);

        if (assignmentRepository != null) {
            assignmentRepository.findFirstByTreeAndActiveTrue(tree).ifPresent(assign -> {
                if (assign.getUser() != null) {
                    tr.setAssignedCaretakerName(assign.getUser().getFullName());
                    tr.setAssignedCaretakerId(assign.getUser().getId());
                }
            });
        }

        if (recommendationRepository != null) {
            recommendationRepository.findFirstByTreeOrderByGeneratedAtDesc(tree).ifPresent(rec -> {
                tr.setLatestRecommendation(rec.getRecommendationText());
                if (rec.getPriority() != null) {
                    tr.setLatestRecommendationPriority(rec.getPriority().name());
                }
                tr.setLatestFertilizerRecommendation(rec.getFertilizerRecommendation());
            });
        }

        boolean healthSet = false;
        if (monitoringRecordRepository != null) {
            Optional<MonitoringRecord> mrOpt = monitoringRecordRepository.findFirstByTreeOrderByRecordedDateDesc(tree);
            if (mrOpt.isPresent()) {
                MonitoringRecord mr = mrOpt.get();
                if (mr.getHealthStatus() != null) {
                    tr.setLatestHealthStatus(mr.getHealthStatus().name());
                }
                if (mr.getSurvivalStatus() != null) {
                    tr.setLatestSurvivalStatus(mr.getSurvivalStatus().name());
                }
                healthSet = true;
            }
        }

        if (!healthSet && healthRecordRepository != null) {
            Optional<HealthRecord> hrOpt = healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(tree);
            if (hrOpt.isPresent()) {
                HealthRecord hr = hrOpt.get();
                if (hr.getPredictedHealth() != null) {
                    tr.setLatestHealthStatus(hr.getPredictedHealth().name());
                    tr.setLatestSurvivalStatus(hr.getPredictedHealth() == HealthStatus.HEALTHY ? "SURVIVED" :
                            hr.getPredictedHealth() == HealthStatus.DEAD ? "DEAD" :
                                    hr.getPredictedHealth() == HealthStatus.UNKNOWN ? "UNKNOWN" : "AT_RISK");
                }
                tr.setLatestHealthImagePath(hr.getImagePath());
                if (hr.getConfidenceScore() != null) {
                    tr.setLatestHealthConfidencePercentage((int) Math.round(hr.getConfidenceScore() * 100));
                }
                healthSet = true;
            }
        }

        if (!healthSet) {
            tr.setLatestHealthStatus("UNKNOWN");
            tr.setLatestSurvivalStatus("UNKNOWN");
        }

        return tr;
    }

    public List<TreeResponse> getAllTreesEnriched() {
        return treeRepository.findAll().stream()
                .map(this::toEnrichedResponse)
                .collect(Collectors.toList());
    }

    public TreeResponse getTreeByIdEnriched(Long id) {
        return toEnrichedResponse(getTreeById(id));
    }

    public TreeResponse getTreeByCodeEnriched(String treeCode) {
        return toEnrichedResponse(getTreeByCode(treeCode));
    }

    public Tree getTreeById(Long id) {
        return treeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with id: " + id));
    }

    public Tree getTreeByCode(String treeCode) {
        return treeRepository.findByTreeCode(treeCode)
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with code: " + treeCode));
    }

    public Tree updateTree(Long id, TreeRequest request) {
        Tree tree = getTreeById(id);
        tree.setTreeName(request.getTreeName());
        tree.setSpecies(request.getSpecies());
        tree.setPlantingDate(request.getPlantingDate());
        if (request.getAgeInMonths() != null) {
            tree.setAgeInMonths(request.getAgeInMonths());
        }
        tree.setLatitude(request.getLatitude());
        tree.setLongitude(request.getLongitude());
        tree.setLocationAddress(request.getLocationAddress());
        return treeRepository.save(tree);
    }

    public void deleteTree(Long id) {
        Tree tree = getTreeById(id);
        tree.setStatus("INACTIVE");
        treeRepository.save(tree);
    }
}
