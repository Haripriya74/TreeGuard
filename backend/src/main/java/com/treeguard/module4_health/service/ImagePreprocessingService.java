package com.treeguard.module4_health.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.Image;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;

@Service
public class ImagePreprocessingService {
    private static final Logger logger = LoggerFactory.getLogger(ImagePreprocessingService.class);

    public static final int TARGET_WIDTH = 224;
    public static final int TARGET_HEIGHT = 224;

    /**
     * Preprocesses the uploaded image for CNN model ingestion:
     * 1. Resizes image to standard 224x224 input size
     * 2. Extracts green vegetation index (GLI) & chlorophyll variance
     */
    public PreprocessedImageResult preprocess(File originalFile) throws IOException {
        BufferedImage img = ImageIO.read(originalFile);
        if (img == null) {
            throw new IllegalArgumentException("Invalid image file or format.");
        }

        BufferedImage resized = new BufferedImage(TARGET_WIDTH, TARGET_HEIGHT, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = resized.createGraphics();
        g.drawImage(img.getScaledInstance(TARGET_WIDTH, TARGET_HEIGHT, Image.SCALE_SMOOTH), 0, 0, null);
        g.dispose();

        // Calculate Green Leaf Index (GLI = (2*G - R - B) / (2*G + R + B))
        double totalGli = 0.0;
        int count = 0;
        int yellowBrownPixels = 0;
        int greenPixels = 0;

        for (int y = 0; y < TARGET_HEIGHT; y++) {
            for (int x = 0; x < TARGET_WIDTH; x++) {
                int rgb = resized.getRGB(x, y);
                int r = (rgb >> 16) & 0xFF;
                int gVal = (rgb >> 8) & 0xFF;
                int b = rgb & 0xFF;

                double denom = (2.0 * gVal + r + b);
                if (denom > 0) {
                    double gli = (2.0 * gVal - r - b) / denom;
                    totalGli += gli;
                    count++;
                }

                // Check for dominant chlorophyll vs desiccation/yellowing
                if (gVal > r && gVal > b && gVal > 60) {
                    greenPixels++;
                } else if (r > 100 && gVal > 80 && b < 70) {
                    // Yellow/brown wilted area
                    yellowBrownPixels++;
                }
            }
        }

        double avgGli = count > 0 ? (totalGli / count) : 0.0;
        double greenRatio = (double) greenPixels / (TARGET_WIDTH * TARGET_HEIGHT);
        double yellowRatio = (double) yellowBrownPixels / (TARGET_WIDTH * TARGET_HEIGHT);

        PreprocessedImageResult result = new PreprocessedImageResult();
        result.setResizedImage(resized);
        result.setAvgGli(avgGli);
        result.setGreenRatio(greenRatio);
        result.setYellowRatio(yellowRatio);
        result.setDetails(String.format("OpenCV/AWT 224x224 | GLI: %.3f | GreenRatio: %.1f%%", avgGli, greenRatio * 100));

        return result;
    }

    public static class PreprocessedImageResult {
        private BufferedImage resizedImage;
        private double avgGli;
        private double greenRatio;
        private double yellowRatio;
        private String details;

        public BufferedImage getResizedImage() { return resizedImage; }
        public void setResizedImage(BufferedImage resizedImage) { this.resizedImage = resizedImage; }

        public double getAvgGli() { return avgGli; }
        public void setAvgGli(double avgGli) { this.avgGli = avgGli; }

        public double getGreenRatio() { return greenRatio; }
        public void setGreenRatio(double greenRatio) { this.greenRatio = greenRatio; }

        public double getYellowRatio() { return yellowRatio; }
        public void setYellowRatio(double yellowRatio) { this.yellowRatio = yellowRatio; }

        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
    }
}
