import { useEffect, useState, type ReactElement } from "react";
import { Link } from "react-router";
import { Bouton } from "@/shared/ui";
import {
  getEmployes,
  modifierEmploye,
  versEmployeInput,
  type Employe,
} from "@/services/employeService";
import { PersonnelLayout } from "./PersonnelLayout";

export function GestionGrades(): ReactElement {
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [grades, setGrades] = useState<Record<number, string>>({});
  const [chargement, setChargement] = useState(true);
  const [enregistrementId, setEnregistrementId] = useState<number | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    getEmployes()
      .then((donnees) => {
        setEmployes(donnees);
        setGrades(
          Object.fromEntries(
            donnees.map((employe) => [employe.id, employe.grade]),
          ),
        );
      })
      .catch((erreurChargement) => {
        setErreur(
          erreurChargement instanceof Error
            ? erreurChargement.message
            : "Impossible de charger les employés.",
        );
      })
      .finally(() => setChargement(false));
  }, []);

  const enregistrerGrade = async (employe: Employe) => {
    const grade = grades[employe.id]?.trim();
    if (!grade) {
      setErreur("Le grade est obligatoire.");
      return;
    }

    setErreur("");
    setEnregistrementId(employe.id);
    try {
      const employeMisAJour = await modifierEmploye(employe.id, {
        ...versEmployeInput(employe),
        grade,
      });
      setEmployes((courants) =>
        courants.map((courant) =>
          courant.id === employeMisAJour.id ? employeMisAJour : courant,
        ),
      );
      setGrades((courants) => ({
        ...courants,
        [employeMisAJour.id]: employeMisAJour.grade,
      }));
    } catch (erreurEnregistrement) {
      setErreur(
        erreurEnregistrement instanceof Error
          ? erreurEnregistrement.message
          : "Impossible d’enregistrer le grade.",
      );
    } finally {
      setEnregistrementId(null);
    }
  };

  return (
    <PersonnelLayout
      titre="GRADES"
      description="Gestion des grades du personnel"
    >
      <nav className="employes-onglets" aria-label="Gestion du personnel">
        <Link className="employes-onglet" to="/employes">
          Employés
        </Link>
        <Link className="employes-onglet" to="/departements">
          Départements
        </Link>
        <Link
          className="employes-onglet employes-onglet-actif"
          to="/grades"
          aria-current="page"
        >
          Grades
        </Link>
      </nav>

      <section className="employes-table grades-table" aria-label="Grades">
        <div className="employes-table-header" role="row">
          <span>Matricule</span>
          <span>Employé</span>
          <span>Grade</span>
          <span>Département</span>
          <span>Action</span>
        </div>
        {chargement && (
          <p className="employes-table-message">Chargement des grades…</p>
        )}
        {erreur && (
          <p className="employes-table-message employes-table-error" role="alert">
            {erreur}
          </p>
        )}
        {!chargement && !erreur && employes.length === 0 && (
          <p className="employes-table-message">Aucun employé trouvé.</p>
        )}
        {!chargement &&
          !erreur &&
          employes.map((employe) => (
            <div className="employes-table-row grades-table-row" key={employe.id}>
              <span className="employes-matricule">{employe.matricule}</span>
              <span>{employe.prenom} {employe.nom}</span>
              <input
                className="grades-table-input"
                aria-label={`Nouveau grade de ${employe.prenom} ${employe.nom}`}
                value={grades[employe.id] ?? ""}
                onChange={(event) =>
                  setGrades((courants) => ({
                    ...courants,
                    [employe.id]: event.target.value,
                  }))
                }
                disabled={enregistrementId !== null}
              />
              <span>{employe.departement?.nom ?? "—"}</span>
              <Bouton
                className="grades-table-save"
                onClick={() => void enregistrerGrade(employe)}
                disabled={enregistrementId !== null}
              >
                {enregistrementId === employe.id ? "…" : "Enregistrer"}
              </Bouton>
            </div>
          ))}
        {!chargement && !erreur && employes.length > 0 && (
          <p className="employes-table-count">
            {employes.length} employé{employes.length > 1 ? "s" : ""}
          </p>
        )}
      </section>
    </PersonnelLayout>
  );
}
