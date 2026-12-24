package com.copdesk.statistiques;

import com.copdesk.personnes.PersonneRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class StatistiquesService {

    private final PersonneRepository personnes;

    public StatistiquesService(PersonneRepository personnes) {
        this.personnes = personnes;
    }

    /** Pour l'instant, seul le nombre de personnes est calculé. Les affaires viendront avec le lot 3. */
    public Map<String, Long> consulter() {
        Map<String, Long> statistiques = new LinkedHashMap<>();
        statistiques.put("personnes", personnes.count());
        return statistiques;
    }
}