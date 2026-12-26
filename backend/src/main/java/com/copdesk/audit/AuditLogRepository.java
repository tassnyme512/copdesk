package com.copdesk.audit;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    /** Les actions les plus récentes en premier (servira à l'écran de la tâche 1.13). */
    Page<AuditLog> findAllByOrderByDateActionDescIdDesc(Pageable page);
}
