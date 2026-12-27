package com.copdesk.statistiques;

import com.copdesk.affaires.Affaire;
import com.copdesk.affaires.AffaireRepository;
import com.copdesk.departements.DepartementRepository;
import com.copdesk.employes.EmployeRepository;
import com.copdesk.personnes.PersonneRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatistiquesService {

    private final PersonneRepository personnes;
    private final AffaireRepository affaires;
    private final EmployeRepository employes;
    private final DepartementRepository departements;

    public StatistiquesService(PersonneRepository personnes, AffaireRepository affaires,
            EmployeRepository employes, DepartementRepository departements) {
        this.personnes = personnes;
        this.affaires = affaires;
        this.employes = employes;
        this.departements = departements;
    }

    @Transactional(readOnly = true)
    public Statistiques consulter() {
        var toutes = affaires.findAll();
        Map<String, Long> totaux = new LinkedHashMap<>();
        totaux.put("affaires", (long) toutes.size());
        totaux.put("personnes", personnes.count());
        totaux.put("employes", employes.count());
        totaux.put("departements", departements.count());
        return new Statistiques(
                totaux,
                toutes.stream().collect(Collectors.groupingBy(a -> a.getStatut().name(), Collectors.counting())),
                toutes.stream().collect(Collectors.groupingBy(StatistiquesService::departement, Collectors.counting())));
    }

    private static String departement(Affaire a) {
        return a.getDepartement() == null ? "—" : a.getDepartement().getNom();
    }

    public record Statistiques(
            Map<String, Long> totaux, Map<String, Long> parStatut, Map<String, Long> parDepartement) {
    }
}
