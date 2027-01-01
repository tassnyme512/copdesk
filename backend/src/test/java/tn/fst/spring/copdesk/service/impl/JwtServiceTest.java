package tn.fst.spring.copdesk.service.impl;

import tn.fst.spring.copdesk.service.IJwtService;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SECRET = "une-cle-de-test-d-au-moins-trente-deux-caracteres";

    @Test
    void unJetonValideDonneLeLogin() {
        IJwtService jwt = new JwtServiceImpl(SECRET, 60);

        String jeton = jwt.genererJeton("OFF-001", "OFFICIER");

        assertThat(jeton.split("\\.")).hasSize(3); // en-tête, contenu, signature
        assertThat(jwt.loginDuJeton(jeton)).contains("OFF-001");
    }

    @Test
    void unJetonModifieOuSigneAvecUneAutreCleEstRefuse() {
        IJwtService jwt = new JwtServiceImpl(SECRET, 60);
        String jeton = jwt.genererJeton("OFF-001", "OFFICIER");

        // Contenu d'un autre jeton (ADM-001) avec la signature du premier : la signature ne correspond plus
        String[] morceaux = jeton.split("\\.");
        String autreContenu = jwt.genererJeton("ADM-001", "ADMINISTRATEUR").split("\\.")[1];
        assertThat(jwt.loginDuJeton(morceaux[0] + "." + autreContenu + "." + morceaux[2])).isEmpty();
        assertThat(new JwtServiceImpl(SECRET + "-autre", 60).loginDuJeton(jeton)).isEmpty();
        assertThat(jwt.loginDuJeton("pas-un-jeton")).isEmpty();
    }

    @Test
    void unJetonExpireEstRefuse() {
        IJwtService expire = new JwtServiceImpl(SECRET, -1); // expiré une minute après sa création… dans le passé

        assertThat(expire.loginDuJeton(expire.genererJeton("OFF-001", "OFFICIER"))).isEmpty();
    }

    @Test
    void uneCleTropCourteEstRefuseeAuDemarrage() {
        assertThatThrownBy(() -> new JwtServiceImpl("trop-courte", 60)).isInstanceOf(IllegalStateException.class);
    }
}
