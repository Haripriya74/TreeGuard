package com.treeguard.module5_growth.entity;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module4_health.entity.HealthStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "monitoring_records")
public class MonitoringRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tree_id", nullable = false)
    private Tree tree;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "caretaker_id")
    private User caretaker;

    @Column(name = "recorded_date", nullable = false)
    private LocalDateTime recordedDate = LocalDateTime.now();

    @Column(name = "image_path", length = 255)
    private String imagePath;

    @Enumerated(EnumType.STRING)
    @Column(name = "health_status", nullable = false, length = 50, columnDefinition = "varchar(50)")
    private HealthStatus healthStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "survival_status", nullable = false, length = 20)
    private SurvivalStatus survivalStatus;

    @Column(name = "growth_observation", length = 1000)
    private String growthObservation;

    @Column(name = "foliage_condition", length = 100)
    private String foliageCondition;

    @Column(name = "estimated_height_cm")
    private Double estimatedHeightCm;

    @Column(name = "canopy_spread_cm")
    private Double canopySpreadCm;

    @Column(name = "remarks", length = 1000)
    private String remarks;

    public MonitoringRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Tree getTree() { return tree; }
    public void setTree(Tree tree) { this.tree = tree; }

    public User getCaretaker() { return caretaker; }
    public void setCaretaker(User caretaker) { this.caretaker = caretaker; }

    public LocalDateTime getRecordedDate() { return recordedDate; }
    public void setRecordedDate(LocalDateTime recordedDate) { this.recordedDate = recordedDate; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public HealthStatus getHealthStatus() { return healthStatus; }
    public void setHealthStatus(HealthStatus healthStatus) { this.healthStatus = healthStatus; }

    public SurvivalStatus getSurvivalStatus() { return survivalStatus; }
    public void setSurvivalStatus(SurvivalStatus survivalStatus) { this.survivalStatus = survivalStatus; }

    public String getGrowthObservation() { return growthObservation; }
    public void setGrowthObservation(String growthObservation) { this.growthObservation = growthObservation; }

    public String getFoliageCondition() { return foliageCondition; }
    public void setFoliageCondition(String foliageCondition) { this.foliageCondition = foliageCondition; }

    public Double getEstimatedHeightCm() { return estimatedHeightCm; }
    public void setEstimatedHeightCm(Double estimatedHeightCm) { this.estimatedHeightCm = estimatedHeightCm; }

    public Double getCanopySpreadCm() { return canopySpreadCm; }
    public void setCanopySpreadCm(Double canopySpreadCm) { this.canopySpreadCm = canopySpreadCm; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
