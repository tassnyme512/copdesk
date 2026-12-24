import { useEffect, useState, type ReactElement } from "react";
import { Link, useLocation, useParams } from "react-router";
import {
  getEmploye,
  type Employe,
  type EmployeType,
} from "@/services/employeService";
import { PersonnelLayout } from "./PersonnelLayout";

const libellesType: Record<EmployeType, string> = {
  OFFICIER: "Officier",
  ADMINISTRATEUR: "Administrateur",
  CHEF_DEPARTEMENT: "Chef de département",
  CHEF_COMMISSARIAT: "Chef de commissariat",
};

function formaterDate(date: string | null): string {
  if (!date) return "—";
  const [annee, mois, jour] = date.split("-");
  return `${jour}/${mois}/${annee}`;
}

export function EmployeDetail(): ReactElement {
  const { id } = useParams();
  const location = useLocation();
  const employeId = Number(id);
  const identifiantValide = Number.isInteger(employeId) && employeId > 0;
  const [employe, setEmploye] = useState<Employe | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    if (!identifiantValide) {
      return () => {
        actif = false;
      };
    }

    getEmploye(employeId)
      .then((donnees) => {
        if (actif) setEmploye(donnees);
      })
      .catch((erreurChargement) => {
        if (actif) {
          setErreur(
            erreurChargement instanceof Error
              ? erreurChargement.message
              : "Impossible de charger cet employé.",
          );
        }
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [employeId, identifiantValide]);

  const typeEmploye = employe?.type
    ? libellesType[employe.type]
    : "—";
  const erreurAffichee = identifiantValide
    ? erreur
    : "Identifiant d’employé invalide.";
  const navigationState = location.state;
  const messageSucces =
    typeof navigationState === "object"
    && navigationState !== null
    && "message" in navigationState
    && typeof navigationState.message === "string"
      ? navigationState.message
      : "";

  return (
    <PersonnelLayout
      titre="FICHE EMPLOYÉ"
      description="Informations et affectation de l’employé"
      classeShell="employe-detail-shell"
    >
      <section className="employe-detail-card" aria-label="Fiche employé">
        {identifiantValide && chargement && <p>Chargement de l’employé…</p>}
        {erreurAffichee && (
          <p className="employe-form-error" role="alert">
            {erreurAffichee}
          </p>
        )}
        {messageSucces && (
          <p className="employe-form-success" role="status">
            {messageSucces}
          </p>
        )}
        {employe && (
          <>
            <h2>{`${employe.prenom} ${employe.nom}`}</h2>
            <p className="employe-detail-matricule">{employe.matricule}</p>
            <dl className="employe-detail-fields">
              <div>
                <dt>Type</dt>
                <dd>{typeEmploye}</dd>
              </div>
              <div>
                <dt>Grade</dt>
                <dd>{employe.grade}</dd>
              </div>
              <div>
                <dt>Département</dt>
                <dd>{employe.departement?.nom ?? "—"}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{employe.email || "—"}</dd>
              </div>
              <div>
                <dt>Téléphone</dt>
                <dd>{employe.telephone || "—"}</dd>
              </div>
              <div>
                <dt>Date d’embauche</dt>
                <dd>{formaterDate(employe.dateEmbauche)}</dd>
              </div>
              {employe.type === "OFFICIER" && (
                <div>
                  <dt>Spécialité</dt>
                  <dd>{employe.specialite || "—"}</dd>
                </div>
              )}
              {employe.type === "ADMINISTRATEUR" && (
                <div>
                  <dt>Niveau d’accès</dt>
                  <dd>{employe.niveauAcces || "—"}</dd>
                </div>
              )}
              {employe.type === "CHEF_DEPARTEMENT" && (
                <>
                  <div>
                    <dt>Fonction</dt>
                    <dd>{employe.fonction || "—"}</dd>
                  </div>
                  <div>
                    <dt>Date de nomination</dt>
                    <dd>{formaterDate(employe.dateNomination ?? null)}</dd>
                  </div>
                </>
              )}
              {employe.type === "CHEF_COMMISSARIAT" && (
                <div>
                  <dt>Date de nomination</dt>
                  <dd>{formaterDate(employe.dateNomination ?? null)}</dd>
                </div>
              )}
            </dl>
            <div className="employe-detail-actions">
              <Link to="/employes" className="employe-detail-back">
                <span className="employe-detail-back-chevron" aria-hidden="true">
                  ‹
                </span>
                Retour
              </Link>
              <Link
                to={`/employes/${employe.id}/modifier`}
                className="employe-detail-edit"
              >
                Modifier
              </Link>
            </div>
          </>
        )}
      </section>
    </PersonnelLayout>
  );
}
