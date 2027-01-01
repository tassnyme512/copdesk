package tn.fst.spring.copdesk;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.EnableAspectJAutoProxy;

@SpringBootApplication
@EnableAspectJAutoProxy
public class CopdeskApplication {

    public static void main(String[] args) {
        SpringApplication.run(CopdeskApplication.class, args);
    }
}
