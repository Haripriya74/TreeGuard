package com.treeguard.module6_recommendations.dto;

import com.treeguard.module6_recommendations.entity.Priority;
import com.treeguard.module6_recommendations.entity.Recommendation;
import java.time.LocalDateTime;

public class RecommendationResponse {
    private Long id;
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String ruleTriggered;
    private String recommendationText;
    private String fertilizerRecommendation;
    private Priority priority;
    private LocalDateTime generatedAt;
    private boolean active;

    public static RecommendationResponse fromEntity(Recommendation r) {
        RecommendationResponse resp = new RecommendationResponse();
        resp.setId(r.getId());
        if (r.getTree() != null) {
            resp.setTreeId(r.getTree().getId());
            resp.setTreeCode(r.getTree().getTreeCode());
            resp.setTreeName(r.getTree().getTreeName());
        }
        resp.setRuleTriggered(r.getRuleTriggered());
        resp.setRecommendationText(r.getRecommendationText());
        resp.setFertilizerRecommendation(r.getFertilizerRecommendation());
        resp.setPriority(r.getPriority());
        resp.setGeneratedAt(r.getGeneratedAt());
        resp.setActive(r.isActive());
        return resp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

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
