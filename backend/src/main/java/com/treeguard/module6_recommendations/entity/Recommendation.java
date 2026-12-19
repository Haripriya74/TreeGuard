package com.treeguard.module6_recommendations.entity;

import com.treeguard.module2_trees.entity.Tree;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recommendations")
public class Recommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tree_id", nullable = false)
    private Tree tree;

    @Column(name = "rule_triggered", nullable = false, length = 100)
    private String ruleTriggered;

    @Column(name = "recommendation_text", nullable = false, length = 1000)
    private String recommendationText;

    @Column(name = "fertilizer_recommendation", length = 1000)
    private String fertilizerRecommendation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority;

    @Column(name = "generated_at", nullable = false)
    private LocalDateTime generatedAt = LocalDateTime.now();

    @Column(nullable = false)
    private boolean active = true;

    public Recommendation() {}

    public Recommendation(Tree tree, String ruleTriggered, String recommendationText,
                          String fertilizerRecommendation, Priority priority) {
        this.tree = tree;
        this.ruleTriggered = ruleTriggered;
        this.recommendationText = recommendationText;
        this.fertilizerRecommendation = fertilizerRecommendation;
        this.priority = priority;
        this.generatedAt = LocalDateTime.now();
        this.active = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Tree getTree() { return tree; }
    public void setTree(Tree tree) { this.tree = tree; }

    public String getRuleTriggered() { return ruleTriggered; }
    public void setRuleTriggered(String ruleTriggered) { this.ruleTriggered = ruleTriggered; }

    public String getRecommendationText() { return recommendationText; }
    public void setRecommendationText(String recommendationText) { this.recommendationText = recommendationText; }

    public String getFertilizerRecommendation() { return fertilizerRecommendation; }
    public void setFertilizerRecommendation(String fertilizerRecommendation) { this.fertilizerRecommendation = fertilizerRecommendation; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
