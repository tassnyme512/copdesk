
import { useEffect, useState, type ReactElement } from "react";
import { Link } from "react-router";
import { FenetreConfirmation } from "@/shared/ui";
import {
  getEmployes,
  supprimerEmploye,
  type Employe,
} from "../../services/employeService";

import vector2 from "./Vector/vector-2.svg";
import rectangle from "./Vector/rectangle.png";
import vector3 from "./Vector/vector-3.svg";
import vector4 from "./Vector/vector-4.svg";
import vector5 from "./Vector/vector-5.svg";
import vector6 from "./Vector/vector-6.svg";
import vector7 from "./Vector/vector-7.svg";

import "./Departement.css";
import "./Employes.css";

export const PersonnelFr = (): ReactElement => {
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [messageAction, setMessageAction] = useState("");
  const [employeASupprimer, setEmployeASupprimer] =
    useState<Employe | null>(null);
  const [suppression, setSuppression] = useState(false);
  const [scale, setScale] = useState(1);

  // Charger les employés depuis le service
  useEffect(() => {
    getEmployes()
      .then(setEmployes)
      .catch((erreurChargement: unknown) =>
        setErreur(
          erreurChargement instanceof Error
            ? erreurChargement.message
            : "Impossible de charger les employés.",
        ),
      )
      .finally(() => setChargement(false));
  }, []);

  const confirmerSuppression = async () => {
    if (!employeASupprimer || suppression) return;

    setSuppression(true);
    setErreurAction("");
    setMessageAction("");
    try {
      await supprimerEmploye(employeASupprimer.id);
      setEmployes((courants) =>
        courants.filter((employe) => employe.id !== employeASupprimer.id),
      );
      setMessageAction("L’employé a été supprimé.");
      setEmployeASupprimer(null);
    } catch (erreurSuppression) {
      setErreurAction(
        erreurSuppression instanceof Error
          ? erreurSuppression.message
          : "Impossible de supprimer l'employé.",
      );
      setEmployeASupprimer(null);
    } finally {
      setSuppression(false);
    }
  };

  // Adapter la page à la taille de l'écran
  useEffect(() => {
    const resizeCanvas = () => {
      const availableWidth = document.documentElement.clientWidth;
      setScale(Math.max(availableWidth / 1440, 320 / 1440));
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  return (
    <div
      className="dpartements-stage"
      style={{ width: 1440 * scale, height: 900 * scale }}
    >
      <div
        className="dpartements-chef employes-shell"
        style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        <div className="background" />
        <img className="vector-decoratif-haut-gauche" alt="" src={vector2} />
        <img className="rectangle" alt="Logo Copdesk" src={rectangle} />

        <div className="barre-lumineuse">
          <img className="barre-bleue" alt="" src={vector3} />
          <img className="barre-rouge" alt="" src={vector4} />
        </div>

        <img className="vector-5" alt="" src={vector5} />
        <img className="vector-6" alt="" src={vector6} />
        <img className="vector-7" alt="" src={vector7} />

        <div className="text-wrapper effectifs-actif">Effectifs</div>
        <div className="div">FR</div>

        <a
          className="text-wrapper-2"
          href="https://www.figma.com/proto/1T5kKJprKLuunQy02b9bP4/Copdesk?page-id=4%3A2&amp;node-id=368-281"
          rel="noopener noreferrer"
          target="_blank"
        >
          AR
        </a>

        <div className="text-wrapper-3">Copdesk</div>
        <Link className="text-wrapper-4 employes-home-link" to="/">
          Accueil
        </Link>
        <div className="text-wrapper-5">Affaires</div>
        <div className="text-wrapper-6">Coopération</div>
        <div className="text-wrapper-7">ST</div>
        <div className="text-wrapper-8">Samia Ben Youssef</div>
        <div className="text-wrapper-9">Administrateur</div>

        <main className="liste-des">
          <h1 className="text-wrapper-10">PERSONNEL</h1>

          <p className="p">
            Employés, grades et affectations aux départements
          </p>

          <Link className="employes-ajouter" to="/employes/nouveau">
            <span className="employes-plus" aria-hidden="true">
              +
            </span>
            <span className="employes-ajouter-label">Nouvel employé</span>
          </Link>

          <nav className="employes-onglets" aria-label="Gestion du personnel">
            <Link
              className="employes-onglet employes-onglet-actif"
              to="/employes"
              aria-current="page"
            >
              Employés
            </Link>

            <Link className="employes-onglet" to="/departements">
              Départements
            </Link>

            <Link className="employes-onglet" to="/grades">
              Grades
            </Link>
          </nav>

          <section className="employes-table" aria-label="Liste des employés">
            <div className="employes-table-header" role="row">
              <span>Matricule</span>
              <span>Employé</span>
              <span>Grade</span>
              <span>Département</span>
              <span>Actions</span>
            </div>

            {erreurAction && (
              <p
                className="employes-table-message employes-table-error"
                role="alert"
              >
                {erreurAction}
              </p>
            )}
            {messageAction && (
              <p
                className="employes-table-message employes-table-success"
                role="status"
              >
                {messageAction}
              </p>
            )}
            {chargement && (
              <p className="employes-table-message">
                Chargement des employés…
              </p>
            )}

            {erreur && (
              <p
                className="employes-table-message employes-table-error"
                role="alert"
              >
                {erreur}
              </p>
            )}

            {!chargement && !erreur && employes.length === 0 && (
              <p className="employes-table-message">
                Aucun employé trouvé.
              </p>
            )}

            {!chargement &&
              !erreur &&
              employes.map((employe) => (
                <div
                  className="employes-table-row"
                  role="row"
                  key={employe.id}
                >
                  <span className="employes-matricule">
                    {employe.matricule}
                  </span>

                  <span className="employes-table-personne">
                    <strong>{`${employe.prenom} ${employe.nom}`}</strong>
                    <small>{employe.email || "E-mail non renseigné"}</small>
                    <small>{employe.telephone || "Téléphone non renseigné"}</small>
                  </span>
                  <span>{employe.grade}</span>
                  <span>{employe.departement?.nom ?? "—"}</span>
                  <span className="employes-table-actions">
                    <Link
                      className="employes-row-action"
                      to={`/employes/${employe.id}`}
                      aria-label={`Voir ${employe.prenom} ${employe.nom}`}
                      title="Voir"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    </Link>
                    <Link
                      className="employes-row-action"
                      to={`/employes/${employe.id}/modifier`}
                      aria-label={`Modifier ${employe.prenom} ${employe.nom}`}
                      title="Modifier"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M14.7 5.3a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4l-8.1 8.1-3.8.8.8-3.8 7.1-9.1Z" />
                        <path d="M13.5 6.5l4 4" />
                      </svg>
                    </Link>
                    <button
                      type="button"
                      className="employes-row-action employes-row-action-delete"
                      aria-label={`Supprimer ${employe.prenom} ${employe.nom}`}
                      title="Supprimer"
                      onClick={() => {
                        setErreurAction("");
                        setMessageAction("");
                        setEmployeASupprimer(employe);
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" />
                      </svg>
                    </button>
                  </span>
                </div>
              ))}

            {!chargement && !erreur && employes.length > 0 && (
              <p className="employes-table-count">
                Affichage de {employes.length} employé
                {employes.length > 1 ? "s" : ""}
              </p>
            )}
          </section>
        </main>
      </div>
      <FenetreConfirmation
        ouverte={employeASupprimer !== null}
        texte={
          employeASupprimer
            ? `Supprimer l'employé « ${employeASupprimer.prenom} ${employeASupprimer.nom} » ?`
            : ""
        }
        onConfirmer={() => void confirmerSuppression()}
        onAnnuler={() => setEmployeASupprimer(null)}
        danger
      />
    </div>
  );
};
