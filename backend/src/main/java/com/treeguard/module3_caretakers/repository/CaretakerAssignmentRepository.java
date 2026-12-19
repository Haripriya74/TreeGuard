package com.treeguard.module3_caretakers.repository;

import com.treeguard.module1_auth.entity.User;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CaretakerAssignmentRepository extends JpaRepository<CaretakerAssignment, Long> {
    List<CaretakerAssignment> findByUserAndActiveTrue(User user);
    List<CaretakerAssignment> findByTreeAndActiveTrue(Tree tree);
    Optional<CaretakerAssignment> findFirstByTreeAndActiveTrue(Tree tree);
    boolean existsByUserAndTreeAndActiveTrue(User user, Tree tree);
    long countByUserAndActiveTrue(User user);
    List<CaretakerAssignment> findByActiveTrue();
}
