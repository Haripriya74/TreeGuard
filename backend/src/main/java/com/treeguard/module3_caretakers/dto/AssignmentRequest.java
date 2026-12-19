package com.treeguard.module3_caretakers.dto;

import jakarta.validation.constraints.NotNull;

public class AssignmentRequest {
    @NotNull
    private Long caretakerId;

    @NotNull
    private Long treeId;

    private String notes;

    public Long getCaretakerId() { return caretakerId; }
    public void setCaretakerId(Long caretakerId) { this.caretakerId = caretakerId; }

    public Long getTreeId() { return treeId; }
    public void setTreeId(Long treeId) { this.treeId = treeId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
