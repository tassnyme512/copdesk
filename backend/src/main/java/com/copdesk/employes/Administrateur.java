
package com.copdesk.employes;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "administrateurs")
@Getter
@Setter
public class Administrateur extends Employe {

    private String niveauAcces;
}
