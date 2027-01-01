package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.repository.AffaireRepository;
import tn.fst.spring.copdesk.repository.DepartementRepository;
import tn.fst.spring.copdesk.repository.EmployeRepository;
import tn.fst.spring.copdesk.repository.PersonneRepository;
import tn.fst.spring.copdesk.service.IStatistiquesService;
import lombok.RequiredArgsConstructor;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StatistiquesServiceImpl implements IStatistiquesService {

    private final PersonneRepository personnes;
    private final AffaireRepository affaires;
    private final EmployeRepository employes;
    private final DepartementRepository departements;

    /** Les totaux, puis les affaires par statut et par département : la base compte (GROUP BY). */
    @Transactional(readOnly = true)
    @Override
    public Statistiques consulter() {
        Map<String, Long> totaux = new LinkedHashMap<>();
        totaux.put("affaires", affaires.count());
        totaux.put("personnes", personnes.count());
        totaux.put("employes", employes.count());
        totaux.put("departements", departements.count());
        return new Statistiques(totaux, enMap(affaires.compterParStatut()), enMap(affaires.compterParDepartement()));
    }

    /** [clé, nombre] → { "OUVERTE": 4, … }, dans l'ordre de la requête. */
    private static Map<String, Long> enMap(List<Object[]> lignes) {
        Map<String, Long> resultat = new LinkedHashMap<>();
        for (Object[] ligne : lignes) {
            resultat.put(String.valueOf(ligne[0]), (Long) ligne[1]);
        }
        return resultat;
    }
}
