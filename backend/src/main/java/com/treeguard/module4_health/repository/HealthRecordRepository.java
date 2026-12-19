package com.treeguard.module4_health.repository;

import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module4_health.entity.HealthRecord;
import com.treeguard.module4_health.entity.HealthStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    List<HealthRecord> findByTreeOrderByInspectedAtDesc(Tree tree);
    Optional<HealthRecord> findFirstByTreeOrderByInspectedAtDesc(Tree tree);
    Optional<HealthRecord> findFirstByTreeOrderByInspectedAtAsc(Tree tree);
    long countByPredictedHealth(HealthStatus status);
}
