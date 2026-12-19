package com.treeguard.module6_recommendations.repository;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module6_recommendations.entity.Notification;
import com.treeguard.module6_recommendations.entity.Priority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientOrderByCreatedAtDesc(User recipient);
    List<Notification> findByRecipientAndReadFalseOrderByCreatedAtDesc(User recipient);
    long countByRecipientAndReadFalse(User recipient);
    long countByPriority(Priority priority);
    List<Notification> findTop10ByOrderByCreatedAtDesc();
}
