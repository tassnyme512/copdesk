import {
  useEffect,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import { Link, useNavigate } from "react-router";
import { Bouton, FenetreConfirmation } from "@/shared/ui";
import {
  creerDepartement,
  getDepartements,
  supprimerDepartement,
  type Departement,
} from "@/services/departementService";
import { getEmployes, type Employe } from "@/services/employeService";
import vector2 from "@/features/personnel/Vector/vector-2.svg";
import rectangle from "@/features/personnel/Vector/rectangle.png";
import vector3 from "@/features/personnel/Vector/vector-3.svg";
import vector4 from "@/features/personnel/Vector/vector-4.svg";
import vector5 from "@/features/personnel/Vector/vector-5.svg";
import vector6 from "@/features/personnel/Vector/vector-6.svg";
import vector7 from "@/features/personnel/Vector/vector-7.svg";
import "@/features/personnel/Departement.css";
import "./DepartementAdmin.css";

export function DepartementAdmin(): ReactElement {
  const navigate = useNavigate();
  const [scale, setScale] = useState(1);
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [employes, setEmployes] = useState<Employe[] | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurEffectif, setErreurEffectif] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [departementASupprimer, setDepartementASupprimer] =
    useState<Departement | null>(null);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [erreurNom, setErreurNom] = useState("");
  const [erreurFormulaire, setErreurFormulaire] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [suppression, setSuppression] = useState(false);

  useEffect(() => {
    getDepartements()
      .then(setDepartements)
      .catch(() => setErreur("Impossible de charger les départements."))
      .finally(() => setChargement(false));

    getEmployes()
      .then(setEmployes)
      .catch(() => setErreurEffectif("Impossible de charger les effectifs."));
  }, []);

  useEffect(() => {
    const resizeCanvas = () => {
      const availableWidth = document.documentElement.clientWidth;
      setScale(Math.max(availableWidth / 1440, 320 / 1440));
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  const departementIds = new Set(departements.map((departement) => departement.id));
  const totalAgents =
    employes?.filter(
      (employe) =>
        employe.departement?.id != null &&
        departementIds.has(employe.departement.id),
    ).length ?? 0;

  const ouvrirCreation = () => {
    setNom("");
    setDescription("");
    setErreurNom("");
    setErreurFormulaire("");
    setErreurAction("");
    setFormulaireOuvert(true);
  };

  const enregistrerDepartement = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const nomNormalise = nom.trim();
    if (!nomNormalise) {
      setErreurNom("Le nom du département est obligatoire.");
      return;
    }

    setEnregistrement(true);
    setErreurFormulaire("");
    try {
      const donnees = {
        nom: nomNormalise,
        description: description.trim() || null,
      };
      const nouveauDepartement = await creerDepartement(donnees);
      setDepartements((courants) => [...courants, nouveauDepartement]);
      setFormulaireOuvert(false);
    } catch (erreurEnregistrement) {
      setErreurFormulaire(
        erreurEnregistrement instanceof Error
          ? erreurEnregistrement.message
          : "Impossible d’enregistrer le département.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const confirmerSuppression = async () => {
    if (!departementASupprimer || suppression) return;

    setSuppression(true);
    setErreurAction("");
    try {
      await supprimerDepartement(departementASupprimer.id);
      setDepartements((courants) =>
        courants.filter(
          (departement) => departement.id !== departementASupprimer.id,
        ),
      );
      setDepartementASupprimer(null);
    } catch (erreurSuppression) {
      setErreurAction(
        erreurSuppression instanceof Error
          ? erreurSuppression.message
          : "Impossible de supprimer le département.",
      );
      setDepartementASupprimer(null);
    } finally {
      setSuppression(false);
    }
  };

  return (
    <div
      className="dpartements-stage"
      style={{ width: 1440 * scale, height: 900 * scale }}
    >
      <div
        className="dpartements-chef departements-admin"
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
        <div className="text-wrapper-4">Accueil</div>
        <div className="text-wrapper-5">Affaires</div>
        <div className="text-wrapper-6">Coopération</div>
        <div className="text-wrapper-7">ST</div>
        <div className="text-wrapper-8">Samia Ben Youssef</div>
        <div className="text-wrapper-9">Administratrice</div>

        <main className="liste-des">
          <h1 className="text-wrapper-10">DÉPARTEMENTS</h1>
          <p className="p">
            Organisation du commissariat et affectation du personnel
          </p>

          <Bouton
            variante="principal"
            className="departements-admin-button"
            onClick={ouvrirCreation}
          >
            <span className="departements-admin-plus" aria-hidden="true">
              +
            </span>
            <span>Nouveau département</span>
          </Bouton>

          <nav
            className="departements-admin-tabs"
            aria-label="Gestion du personnel"
          >
            <Link className="departements-admin-tab" to="/employes">
              Employés
            </Link>
            <Link
              className="departements-admin-tab departements-admin-tab-active"
              to="/departements"
              aria-current="page"
            >
              Départements
            </Link>
            <Link className="departements-admin-tab" to="/grades">
              Grades
            </Link>
          </nav>

          <section
            className="departements-admin-card"
            aria-label="Liste des départements"
          >
            <div className="departements-admin-card-header" role="row">
              <span>Département</span>
              <span>Description</span>
              <span>Chef</span>
              <span>Effectif</span>
              <span>Actions</span>
            </div>

            {erreurAction && (
              <p
                className="departements-admin-message departements-admin-error"
                role="alert"
              >
                {erreurAction}
              </p>
            )}
            {chargement && (
              <p className="departements-admin-message">
                Chargement des départements…
              </p>
            )}
            {erreur && (
              <p className="departements-admin-message departements-admin-error" role="alert">
                {erreur}
              </p>
            )}
            {!chargement && !erreur && departements.length === 0 && (
              <p className="departements-admin-message">
                Aucun département trouvé.
              </p>
            )}
            {!chargement &&
              !erreur &&
              departements.map((departement) => {
                const agents =
                  employes?.filter(
                    (employe) => employe.departement?.id === departement.id,
                  ) ?? [];
                const chef = employes?.find(
                  (employe) =>
                    employe.id === departement.chefDepartementId,
                );

                return (
                  <div
                    className="departements-admin-card-row"
                    role="row"
                    key={departement.id}
                  >
                    <span>{departement.nom}</span>
                    <span className="departements-admin-description">
                      {departement.description || "—"}
                    </span>
                    <span>{chef ? `${chef.prenom} ${chef.nom}` : "—"}</span>
                    <span>{employes ? agents.length : "—"}</span>
                    <span className="departements-admin-actions">
                      <Link
                        to={`/departements/${departement.id}`}
                        className="departements-admin-row-action"
                        aria-label={`Voir le département ${departement.nom}`}
                        title="Voir le département"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        className="departements-admin-row-action"
                        aria-label={`Modifier ${departement.nom}`}
                        title="Modifier"
                        onClick={() =>
                          navigate(`/departements/${departement.id}/modifier`)
                        }
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M14.7 5.3a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4l-8.1 8.1-3.8.8.8-3.8 7.1-9.1Z" />
                          <path d="M13.5 6.5l4 4" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="departements-admin-row-action departements-admin-row-action-delete"
                        aria-label={`Supprimer ${departement.nom}`}
                        title="Supprimer"
                        onClick={() => {
                          setErreurAction("");
                          setDepartementASupprimer(departement);
                        }}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" />
                        </svg>
                      </button>
                    </span>
                  </div>
                );
              })}

            {!chargement && !erreur && departements.length > 0 && (
              <p className="departements-admin-summary">
                {erreurEffectif
                  ? erreurEffectif
                  : employes
                    ? `Total : ${totalAgents} agents répartis dans ${departements.length} départements`
                    : "Chargement des effectifs…"}
              </p>
            )}
          </section>
        </main>
      </div>
      {formulaireOuvert && (
        <div
          className="departements-admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !enregistrement) {
              setFormulaireOuvert(false);
            }
          }}
        >
          <form
            className="departements-admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="departements-admin-modal-title"
            onSubmit={enregistrerDepartement}
          >
            <h2 id="departements-admin-modal-title">Nouveau département</h2>
            <label className="departements-admin-field">
              <span>Nom du département</span>
              <input
                autoFocus
                required
                value={nom}
                onChange={(event) => {
                  setNom(event.target.value);
                  setErreurNom("");
                }}
                aria-invalid={Boolean(erreurNom)}
                disabled={enregistrement}
              />
              {erreurNom && <span role="alert">{erreurNom}</span>}
            </label>
            <label className="departements-admin-field">
              <span>Description</span>
              <textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={enregistrement}
              />
            </label>
            {erreurFormulaire && (
              <p className="departements-admin-error" role="alert">
                {erreurFormulaire}
              </p>
            )}
            <div className="departements-admin-modal-actions">
              <Bouton
                variante="secondaire"
                onClick={() => setFormulaireOuvert(false)}
                disabled={enregistrement}
              >
                Annuler
              </Bouton>
              <Bouton type="submit" disabled={enregistrement}>
                {enregistrement ? "Enregistrement…" : "Enregistrer"}
              </Bouton>
            </div>
          </form>
        </div>
      )}
      <FenetreConfirmation
        ouverte={departementASupprimer !== null}
        texte={
          departementASupprimer
            ? `Supprimer le département « ${departementASupprimer.nom} » ? Les employés affectés resteront dans la base sans département.`
            : ""
        }
        onConfirmer={() => void confirmerSuppression()}
        onAnnuler={() => setDepartementASupprimer(null)}
        danger
      />
    </div>
  );
}
