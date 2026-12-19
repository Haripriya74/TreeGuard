package com.treeguard.module3_caretakers.service;

import com.treeguard.module1_auth.dto.RegisterRequest;
import com.treeguard.module1_auth.dto.UserDto;
import com.treeguard.module1_auth.entity.Role;
import com.treeguard.module1_auth.entity.User;
import com.treeguard.module1_auth.repository.UserRepository;
import com.treeguard.module2_trees.dto.TreeResponse;
import com.treeguard.module2_trees.entity.Tree;
import com.treeguard.module2_trees.repository.TreeRepository;
import com.treeguard.module3_caretakers.dto.AssignmentRequest;
import com.treeguard.module3_caretakers.dto.AssignmentResponse;
import com.treeguard.module3_caretakers.dto.CaretakerUpdateDto;
import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import com.treeguard.module3_caretakers.repository.CaretakerAssignmentRepository;
import com.treeguard.module4_health.repository.HealthRecordRepository;
import com.treeguard.module5_growth.repository.MonitoringRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CaretakerService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TreeRepository treeRepository;

    @Autowired
    private CaretakerAssignmentRepository assignmentRepository;

    @Autowired(required = false)
    private HealthRecordRepository healthRecordRepository;

    @Autowired(required = false)
    private MonitoringRecordRepository monitoringRecordRepository;

    @Autowired
    private PasswordEncoder encoder;

    public List<UserDto> getAllCaretakers() {
        return userRepository.findByRole(Role.CARETAKER).stream()
                .map(u -> {
                    UserDto dto = UserDto.fromEntity(u);
                    dto.setAssignedTreesCount(assignmentRepository.countByUserAndActiveTrue(u));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public User addCaretaker(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User caretaker = new User(
                request.getUsername(),
                request.getEmail(),
                encoder.encode(request.getPassword()),
                request.getFullName(),
                request.getPhoneNumber(),
                Role.CARETAKER
        );
        return userRepository.save(caretaker);
    }

    public User updateCaretaker(Long id, CaretakerUpdateDto updateDto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Caretaker not found with id: " + id));

        if (!user.getEmail().equals(updateDto.getEmail()) && userRepository.existsByEmail(updateDto.getEmail())) {
            throw new IllegalArgumentException("Email is already taken by another account");
        }

        user.setFullName(updateDto.getFullName());
        user.setEmail(updateDto.getEmail());
        user.setPhoneNumber(updateDto.getPhoneNumber());
        user.setActive(updateDto.isActive());
        return userRepository.save(user);
    }

    public void deactivateCaretaker(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Caretaker not found with id: " + id));
        user.setActive(false);
        userRepository.save(user);
    }

    public CaretakerAssignment assignTree(AssignmentRequest request) {
        User caretaker = userRepository.findById(request.getCaretakerId())
                .orElseThrow(() -> new IllegalArgumentException("Caretaker not found with id: " + request.getCaretakerId()));

        if (caretaker.getRole() != Role.CARETAKER) {
            throw new IllegalArgumentException("User is not a caretaker");
        }

        Tree tree = treeRepository.findById(request.getTreeId())
                .orElseThrow(() -> new IllegalArgumentException("Tree not found with id: " + request.getTreeId()));

        // Check if already assigned actively to this caretaker
        if (assignmentRepository.existsByUserAndTreeAndActiveTrue(caretaker, tree)) {
            throw new IllegalArgumentException("Tree is already assigned to this caretaker");
        }

        // Deactivate any previous active assignments for this tree if reassigning
        assignmentRepository.findByTreeAndActiveTrue(tree).forEach(a -> {
            a.setActive(false);
            assignmentRepository.save(a);
        });

        CaretakerAssignment assignment = new CaretakerAssignment(caretaker, tree, request.getNotes());
        return assignmentRepository.save(assignment);
    }

    public void unassignTree(Long assignmentId) {
        CaretakerAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Assignment not found with id: " + assignmentId));
        assignment.setActive(false);
        assignmentRepository.save(assignment);
    }

    public List<TreeResponse> getMyAssignedTrees(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        return assignmentRepository.findByUserAndActiveTrue(user).stream()
                .map(assignment -> {
                    Tree tree = assignment.getTree();
                    TreeResponse resp = TreeResponse.fromEntity(tree);
                    resp.setAssignedCaretakerName(user.getFullName());
                    resp.setAssignedCaretakerId(user.getId());

                    if (monitoringRecordRepository != null) {
                        monitoringRecordRepository.findFirstByTreeOrderByRecordedDateDesc(tree)
                                .ifPresent(mr -> {
                                    if (mr.getHealthStatus() != null) resp.setLatestHealthStatus(mr.getHealthStatus().name());
                                    if (mr.getSurvivalStatus() != null) resp.setLatestSurvivalStatus(mr.getSurvivalStatus().name());
                                });
                    }
                    if (resp.getLatestHealthStatus() == null && healthRecordRepository != null) {
                        healthRecordRepository.findFirstByTreeOrderByInspectedAtDesc(tree)
                                .ifPresent(hr -> {
                                    if (hr.getPredictedHealth() != null) {
                                        resp.setLatestHealthStatus(hr.getPredictedHealth().name());
                                    }
                                });
                    }
                    if (resp.getLatestHealthStatus() == null) {
                        resp.setLatestHealthStatus("UNKNOWN");
                    }
                    return resp;
                })
                .collect(Collectors.toList());
    }

    public List<AssignmentResponse> getAllActiveAssignments() {
        return assignmentRepository.findByActiveTrue().stream()
                .map(AssignmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<AssignmentResponse> getAssignmentsByCaretaker(Long caretakerId) {
        User user = userRepository.findById(caretakerId)
                .orElseThrow(() -> new IllegalArgumentException("Caretaker not found: " + caretakerId));
        return assignmentRepository.findByUserAndActiveTrue(user).stream()
                .map(AssignmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public boolean isTreeAssignedToUser(Long treeId, String username) {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return false;
        if (user.getRole() == Role.ADMIN) return true; // Admins have authorization for all trees

        Tree tree = treeRepository.findById(treeId).orElse(null);
        if (tree == null) return false;

        return assignmentRepository.existsByUserAndTreeAndActiveTrue(user, tree);
    }
}
