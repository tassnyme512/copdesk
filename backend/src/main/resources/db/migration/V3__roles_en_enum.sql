-- Règles E6 et E10 du cours : le rôle d'une personne dans une affaire et le type de personne
-- sont des listes fermées, rangées comme des enums (@Enumerated(EnumType.STRING)).
-- Les valeurs déjà en base (« SUSPECT », « PHYSIQUE »…) sont déjà les noms des enums : rien à convertir.

ALTER TABLE implication DROP CHECK ck_implication_role;
ALTER TABLE implication
    MODIFY role ENUM ('SUSPECT', 'CRIMINEL', 'TEMOIN', 'PLAIGNANT', 'VICTIME', 'AVOCAT') NOT NULL;

ALTER TABLE personne
    MODIFY type_identite ENUM ('PHYSIQUE', 'MORALE') NOT NULL DEFAULT 'PHYSIQUE';
