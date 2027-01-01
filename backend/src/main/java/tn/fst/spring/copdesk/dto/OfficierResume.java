package tn.fst.spring.copdesk.dto;

import tn.fst.spring.copdesk.entity.Employe;

/** Un officier chargé d'une affaire. */
public record OfficierResume(Long id, String nom, String grade) {

    public static OfficierResume depuis(Employe officier) {
        return new OfficierResume(
                officier.getId(), officier.getPrenom() + " " + officier.getNom(), officier.getGrade());
    }
}
