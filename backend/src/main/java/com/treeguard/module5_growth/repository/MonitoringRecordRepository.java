package com.treeguard.module5_growth.repository;

import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module5_growth.entity.MonitoringRecord;
import com.treeguard.module5_growth.entity.SurvivalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MonitoringRecordRepository extends JpaRepository<MonitoringRecord, Long> {
    List<MonitoringRecord> findByTreeOrderByRecordedDateDesc(Tree tree);
    List<MonitoringRecord> findByTreeOrderByRecordedDateAsc(Tree tree);
    long countByTree(Tree tree);
    Optional<MonitoringRecord> findFirstByTreeOrderByRecordedDateDesc(Tree tree);
    List<MonitoringRecord> findTop2ByTreeOrderByRecordedDateDesc(Tree tree);
    long countBySurvivalStatus(SurvivalStatus survivalStatus);
    List<MonitoringRecord> findTop10ByOrderByRecordedDateDesc();
}
