package com.copdesk.common;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Titre et description de la page Swagger (http://localhost:8081/swagger-ui.html). */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI copdeskOpenApi() {
        return new OpenAPI().info(new Info()
                .title("CopDesk API")
                .version("1.0")
                .description("Gestion d'un commissariat de police. Pour tester : POST /api/auth/connexion "
                        + "avec un compte d'essai (ADM-001, CC-001, CD-001, OFF-001 ; mot de passe Copdesk2026)."));
    }
}
