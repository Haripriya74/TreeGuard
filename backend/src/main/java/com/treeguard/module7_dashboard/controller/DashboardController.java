package com.treeguard.module7_dashboard.controller;

import com.treeguard.module7_dashboard.dto.AdminDashboardDto;
import com.treeguard.module7_dashboard.dto.CaretakerDashboardDto;
import com.treeguard.module7_dashboard.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardDto> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/caretaker")
    @PreAuthorize("hasRole('CARETAKER') or hasRole('ADMIN')")
    public ResponseEntity<CaretakerDashboardDto> getCaretakerDashboard(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(dashboardService.getCaretakerDashboard(username));
    }
}
