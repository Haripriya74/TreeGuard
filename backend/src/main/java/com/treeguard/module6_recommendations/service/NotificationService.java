package com.treeguard.module6_recommendations.service;

import com.treeguard.module1_auth.entity.Role;
import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import com.treeguard.module3_caretakers.repository.CaretakerAssignmentRepository;
import com.treeguard.module6_recommendations.entity.Notification;
import com.treeguard.module6_recommendations.entity.Priority;
import com.treeguard.module6_recommendations.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CaretakerAssignmentRepository assignmentRepository;

    public void sendAlertForTree(Tree tree, String message, Priority priority) {
        String title = (priority == Priority.URGENT ? "URGENT ALERT: " : "Attention Needed: ") + tree.getTreeCode();

        // 1. Notify Assigned Caretaker if present
        Optional<CaretakerAssignment> assignmentOpt = assignmentRepository.findFirstByTreeAndActiveTrue(tree);
        if (assignmentOpt.isPresent()) {
            User caretaker = assignmentOpt.get().getUser();
            Notification notif = new Notification(caretaker, tree, title, message, "TREE_ALERT", priority);
            notificationRepository.save(notif);
        }

        // 2. Notify Admins
        List<User> admins = userRepository.findByRoleAndActiveTrue(Role.ADMIN);
        for (User admin : admins) {
            Notification adminNotif = new Notification(admin, tree, title,
                    "[" + tree.getTreeName() + " - " + tree.getTreeCode() + "] " + message,
                    "ADMIN_ALERT", priority);
            notificationRepository.save(adminNotif);
        }
    }

    public List<Notification> getUserNotifications(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user);
    }

    public List<Notification> getUnreadNotifications(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
        return notificationRepository.findByRecipientAndReadFalseOrderByCreatedAtDesc(user);
    }

    public long getUnreadCount(String username) {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return 0;
        return notificationRepository.countByRecipientAndReadFalse(user);
    }

    public void markAsRead(Long notificationId, String username) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found: " + notificationId));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
        List<Notification> list = notificationRepository.findByRecipientAndReadFalseOrderByCreatedAtDesc(user);
        for (Notification n : list) {
            n.setRead(true);
        }
        notificationRepository.saveAll(list);
    }
}
