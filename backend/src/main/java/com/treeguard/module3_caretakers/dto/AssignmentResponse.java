package com.treeguard.module3_caretakers.dto;

import com.treeguard.module3_caretakers.entity.CaretakerAssignment;
import java.time.LocalDate;

public class AssignmentResponse {
    private Long id;
    private Long caretakerId;
    private String caretakerName;
    private String caretakerUsername;
    private Long treeId;
    private String treeCode;
    private String treeName;
    private String species;
    private LocalDate assignedDate;
    private String notes;
    private boolean active;

    public static AssignmentResponse fromEntity(CaretakerAssignment assignment) {
        AssignmentResponse response = new AssignmentResponse();
        response.setId(assignment.getId());
        if (assignment.getUser() != null) {
            response.setCaretakerId(assignment.getUser().getId());
            response.setCaretakerName(assignment.getUser().getFullName());
            response.setCaretakerUsername(assignment.getUser().getUsername());
        }
        if (assignment.getTree() != null) {
            response.setTreeId(assignment.getTree().getId());
            response.setTreeCode(assignment.getTree().getTreeCode());
            response.setTreeName(assignment.getTree().getTreeName());
            response.setSpecies(assignment.getTree().getSpecies());
        }
        response.setAssignedDate(assignment.getAssignedDate());
        response.setNotes(assignment.getNotes());
        response.setActive(assignment.isActive());
        return response;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCaretakerId() { return caretakerId; }
    public void setCaretakerId(Long caretakerId) { this.caretakerId = caretakerId; }

    public String getCaretakerName() { return caretakerName; }
    public void setCaretakerName(String caretakerName) { this.caretakerName = caretakerName; }

    public String getCaretakerUsername() { return caretakerUsername; }
    public void setCaretakerUsername(String caretakerUsername) { this.caretakerUsername = caretakerUsername; }

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getTreeCode() { return treeCode; }
    public void setTreeCode(String treeCode) { this.treeCode = treeCode; }

    public String getTreeName() { return treeName; }
    public void setTreeName(String treeName) { this.treeName = treeName; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public LocalDate getAssignedDate() { return assignedDate; }
    public void setAssignedDate(LocalDate assignedDate) { this.assignedDate = assignedDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
