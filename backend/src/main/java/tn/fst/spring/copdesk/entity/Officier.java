
package tn.fst.spring.copdesk.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "officiers")
@Getter
@Setter
public class Officier extends Employe {

    private String specialite;
}
