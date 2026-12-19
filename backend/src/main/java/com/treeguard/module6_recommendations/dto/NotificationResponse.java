package com.treeguard.module6_recommendations.dto;

import com.treeguard.module6_recommendations.entity.Notification;
import com.treeguard.module6_recommendations.entity.Priority;
import java.time.LocalDateTime;

public class NotificationResponse {
    private Long id;
    private Long userId;
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String title;
    private String message;
    private String notificationType;
    private Priority priority;
    private boolean read;
    private LocalDateTime createdAt;

    public static NotificationResponse fromEntity(Notification n) {
        NotificationResponse resp = new NotificationResponse();
        resp.setId(n.getId());
        if (n.getRecipient() != null) {
            resp.setUserId(n.getRecipient().getId());
        }
        if (n.getTree() != null) {
            resp.setTreeId(n.getTree().getId());
            resp.setTreeCode(n.getTree().getTreeCode());
            resp.setTreeName(n.getTree().getTreeName());
        }
        resp.setTitle(n.getTitle());
        resp.setMessage(n.getMessage());
        resp.setNotificationType(n.getNotificationType());
        resp.setPriority(n.getPriority());
        resp.setRead(n.isRead());
        resp.setCreatedAt(n.getCreatedAt());
        return resp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getNotificationType() { return notificationType; }
    public void setNotificationType(String notificationType) { this.notificationType = notificationType; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
