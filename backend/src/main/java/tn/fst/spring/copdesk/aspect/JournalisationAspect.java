package tn.fst.spring.copdesk.aspect;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;

/**
 * Aspect de journalisation (AOP) : chaque méthode publique des services métier
 * est entourée, sans toucher à leur code, pour noter sa durée et ses erreurs.
 */
@Aspect
@Component
@Slf4j
public class JournalisationAspect {

    /** Les implémentations des services (XxxServiceImpl), sauf le service JWT appelé à chaque requête. */
    @Pointcut("execution(public * tn.fst.spring.copdesk.service.impl.*.*(..)) && !within(tn.fst.spring.copdesk.service.impl.JwtServiceImpl)")
    public void servicesMetier() {
    }

    @Around("servicesMetier()")
    public Object journaliser(ProceedingJoinPoint point) throws Throwable {
        String methode = point.getSignature().getDeclaringType().getSimpleName() + "." + point.getSignature().getName();
        long debut = System.currentTimeMillis();
        try {
            Object resultat = point.proceed();
            log.debug("{} terminé en {} ms", methode, System.currentTimeMillis() - debut);
            return resultat;
        } catch (Throwable erreur) {
            log.warn("{} a échoué après {} ms : {}", methode, System.currentTimeMillis() - debut, erreur.getMessage());
            throw erreur;
        }
    }
}
