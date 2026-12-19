package com.treeguard.module3_caretakers.controller;

import com.treeguard.module1_auth.dto.RegisterRequest;
import com.treeguard.module1_auth.dto.UserDto;
import com.treeguard.module1_auth.entity.Role;
import com.treeguard.module1_auth.entity.User;
import com.treeguard.module3_caretakers.dto.CaretakerUpdateDto;
import com.treeguard.module3_caretakers.service.CaretakerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/caretakers")
public class CaretakerController {

    @Autowired
    private CaretakerService caretakerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDto>> getAllCaretakers() {
        return ResponseEntity.ok(caretakerService.getAllCaretakers());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addCaretaker(@Valid @RequestBody RegisterRequest request) {
        try {
            request.setRole(Role.CARETAKER);
            User user = caretakerService.addCaretaker(request);
            return ResponseEntity.ok(UserDto.fromEntity(user));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCaretaker(@PathVariable Long id, @Valid @RequestBody CaretakerUpdateDto updateDto) {
        try {
            User user = caretakerService.updateCaretaker(id, updateDto);
            return ResponseEntity.ok(UserDto.fromEntity(user));
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deactivateCaretaker(@PathVariable Long id) {
        try {
            caretakerService.deactivateCaretaker(id);
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("message", "Caretaker deactivated successfully");
            return ResponseEntity.ok(res);
        } catch (IllegalArgumentException e) {
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", e.getMessage());
            return ResponseEntity.status(404).body(err);
        }
    }
}
