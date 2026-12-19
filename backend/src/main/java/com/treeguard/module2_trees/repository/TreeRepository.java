package com.treeguard.module2_trees.repository;

import com.treeguard.module2_trees.entity.Tree;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TreeRepository extends JpaRepository<Tree, Long> {
    Optional<Tree> findByTreeCode(String treeCode);
    Boolean existsByTreeCode(String treeCode);
    List<Tree> findByStatus(String status);
}
