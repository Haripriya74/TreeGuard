package com.treeguard.module3_caretakers.controller;

import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module3_caretakers.dto.AssignmentRequest;
import com.treeguard.module3_caretakers.dto.AssignmentResponse;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import com.treeguard.module3_caretakers.service.CaretakerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    @Autowired
    private CaretakerService caretakerService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> assignTree(@Valid @RequestBody AssignmentRequest request) {
        try {
            CaretakerAssignment assignment = caretakerService.assignTree(request);
            return ResponseEntity.ok(AssignmentResponse.fromEntity(assignment));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments() {
        return ResponseEntity.ok(caretakerService.getAllActiveAssignments());
    }

    @GetMapping("/caretaker/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AssignmentResponse>> getAssignmentsByCaretaker(@PathVariable Long id) {
        return ResponseEntity.ok(caretakerService.getAssignmentsByCaretaker(id));
    }

    @GetMapping("/my-trees")
    public ResponseEntity<List<TreeResponse>> getMyAssignedTrees(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(caretakerService.getMyAssignedTrees(username));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> unassignTree(@PathVariable Long id) {
        try {
            caretakerService.unassignTree(id);
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("message", "Tree unassigned successfully");
            return ResponseEntity.ok(res);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }
}
