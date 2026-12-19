package com.treeguard.module6_recommendations.repository;

import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module6_recommendations.entity.Priority;
import com.treeguard.module6_recommendations.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByTreeOrderByGeneratedAtDesc(Tree tree);
    Optional<Recommendation> findFirstByTreeOrderByGeneratedAtDesc(Tree tree);
    List<Recommendation> findByActiveTrueOrderByGeneratedAtDesc();
    long countByPriority(Priority priority);
    List<Recommendation> findTop10ByOrderByGeneratedAtDesc();
}
