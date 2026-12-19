package com.treeguard.module4_health.entity;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module2_trees.entity.Tree;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "health_records")
public class HealthRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tree_id", nullable = false)
    private Tree tree;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "caretaker_id")
    private User caretaker;

    @Column(name = "image_path", nullable = false, length = 255)
    private String imagePath;

    @Enumerated(EnumType.STRING)
    @Column(name = "predicted_health", nullable = false, length = 50, columnDefinition = "varchar(50)")
    private HealthStatus predictedHealth;

    @Column(name = "confidence_score", nullable = false)
    private Double confidenceScore;

    @Column(name = "inspected_at", nullable = false)
    private LocalDateTime inspectedAt = LocalDateTime.now();

    @Column(name = "notes", length = 500)
    private String notes;

    @Column(name = "preprocessing_info", length = 255)
    private String preprocessingInfo;

    public HealthRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Tree getTree() { return tree; }
    public void setTree(Tree tree) { this.tree = tree; }

    public User getCaretaker() { return caretaker; }
    public void setCaretaker(User caretaker) { this.caretaker = caretaker; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public HealthStatus getPredictedHealth() { return predictedHealth; }
    public void setPredictedHealth(HealthStatus predictedHealth) { this.predictedHealth = predictedHealth; }

    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }

    public LocalDateTime getInspectedAt() { return inspectedAt; }
    public void setInspectedAt(LocalDateTime inspectedAt) { this.inspectedAt = inspectedAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getPreprocessingInfo() { return preprocessingInfo; }
    public void setPreprocessingInfo(String preprocessingInfo) { this.preprocessingInfo = preprocessingInfo; }
}
