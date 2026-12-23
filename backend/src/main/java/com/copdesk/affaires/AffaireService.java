package com.copdesk.affaires;

import com.copdesk.affaires.dto.AffaireResume;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AffaireService {

    private final AffaireRepository repository;

    public AffaireService(AffaireRepository repository) {
        this.repository = repository;
    }

    /** Toutes les affaires. La tâche 3.3 les limitera à celles de l'utilisateur connecté. */
    public List<AffaireResume> lister() {
        return repository.findAllByOrderByDateCreationDescIdDesc().stream()
                .map(AffaireResume::depuis)
                .toList();
    }
}
