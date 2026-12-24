import { useEffect, useState, type ReactElement } from "react";
import { Link, useParams } from "react-router";
import {
  getDepartement,
  getOfficiersDepartement,
  type Departement,
  type OfficierDepartement,
} from "@/services/departementService";
import { PersonnelLayout } from "./PersonnelLayout";

export function EquipeDepartement(): ReactElement {
  const { id } = useParams();
  const departementId = Number(id);
  const identifiantValide =
    Number.isInteger(departementId) && departementId > 0;
  const [departement, setDepartement] = useState<Departement | null>(null);
  const [officiers, setOfficiers] = useState<OfficierDepartement[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    if (!identifiantValide) {
      return;
    }

    Promise.all([
      getDepartement(departementId),
      getOfficiersDepartement(departementId),
    ])
      .then(([departementCharge, resultat]) => {
        if (actif) setDepartement(departementCharge);
        if (actif) setOfficiers(resultat);
      })
      .catch((erreurChargement: unknown) => {
        if (!actif) return;
        setErreur(
          erreurChargement instanceof Error
            ? erreurChargement.message
            : "Impossible de charger l’équipe du département.",
        );
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [departementId, identifiantValide]);
  const erreurAffichee = identifiantValide
    ? erreur
    : "Identifiant de département invalide.";

  return (
    <PersonnelLayout
      titre="ÉQUIPE DU DÉPARTEMENT"
      description="Officiers affectés à ce département"
      sectionActive="departements"
    >
      <section className="departement-membres-card" aria-label="Équipe du chef">
        <Link to={`/departements/${departementId}`}>‹ Retour au département</Link>
        <h2>{departement?.nom ?? "ÉQUIPE D’OFFICIERS"}</h2>
        <p className="departement-membres-description">
          Seuls les officiers affectés à ce département sont affichés.
        </p>
        {identifiantValide && chargement && (
          <p role="status">Chargement de l’équipe…</p>
        )}
        {erreurAffichee && (
          <p className="employe-form-error" role="alert">
            {erreurAffichee}
          </p>
        )}
        {!chargement && !erreurAffichee && (
          <>
            <p className="departement-membres-count">
              Officiers · {officiers.length}
            </p>
            <div className="departement-membres-list">
              {officiers.map((officier) => (
                <div className="departement-membres-row" key={officier.id}>
                  <span>{`${officier.prenom} ${officier.nom}`}</span>
                  <span>{officier.grade}</span>
                  <span>{officier.matricule}</span>
                </div>
              ))}
              {officiers.length === 0 && (
                <p>Aucun officier n’est affecté à ce département.</p>
              )}
            </div>
          </>
        )}
      </section>
    </PersonnelLayout>
  );
}
