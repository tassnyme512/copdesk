package com.copdesk.affaires.dto;

import com.copdesk.employes.Officier;

/** Un officier chargé d'une affaire. */
public record OfficierResume(Long id, String nom, String grade) {

    public static OfficierResume depuis(Officier officier) {
        return new OfficierResume(
                officier.getId(), officier.getPrenom() + " " + officier.getNom(), officier.getGrade());
    }
}
