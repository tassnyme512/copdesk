import { useEffect, useMemo, useState, type FormEvent, type ReactElement } from "react";
import { Link, useLocation, useParams } from "react-router";
import { createPortal } from "react-dom";
import {
  designerChefDepartement,
  getDepartement,
  modifierDepartement,
  type Departement,
} from "@/services/departementService";
import {
  getEmployes,
  modifierEmploye,
  supprimerEmploye,
  versEmployeInput,
  type Employe,
} from "@/services/employeService";
import { Bouton, FenetreConfirmation } from "@/shared/ui";
import { PersonnelLayout } from "./PersonnelLayout";
import "./DepartementDetail.css";

export function DepartementDetail(): ReactElement {
  const { id } = useParams();
  const location = useLocation();
  const modeModification = location.pathname.endsWith("/modifier");
  const departementId = Number(id);
  const identifiantValide =
    Number.isInteger(departementId) && departementId > 0;
  const [departement, setDepartement] = useState<Departement | null>(null);
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [chefOuvert, setChefOuvert] = useState(false);
  const [nouveauChefId, setNouveauChefId] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [erreurNom, setErreurNom] = useState("");
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [employeSelectionne, setEmployeSelectionne] = useState("");
  const [employeARetirer, setEmployeARetirer] = useState<Employe | null>(null);
  const [employeASupprimer, setEmployeASupprimer] =
    useState<Employe | null>(null);

  useEffect(() => {
    let actif = true;

    if (!identifiantValide) {
      return;
    }

    Promise.all([getDepartement(departementId), getEmployes()])
      .then(([departementCharge, employesCharges]) => {
        if (!actif) return;
        setDepartement(departementCharge);
        setEmployes(employesCharges);
        setNom(departementCharge.nom);
        setDescription(departementCharge.description ?? "");
      })
      .catch((erreurChargement: unknown) => {
        if (!actif) return;
        setErreur(
          erreurChargement instanceof Error
            ? erreurChargement.message
            : "Impossible de charger la fiche du département.",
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

  const membres = useMemo(
    () =>
      employes.filter(
        (employe) => employe.departement?.id === departementId,
      ),
    [departementId, employes],
  );
  const chefsEligibles = membres.filter(
    (employe) => employe.type === "CHEF_DEPARTEMENT",
  );
  const chefActuel = membres.find(
    (employe) =>
      employe.type === "CHEF_DEPARTEMENT"
      && employe.id === departement?.chefDepartementId,
  );
  const employesDisponibles = employes.filter(
    (employe) => employe.departement?.id !== departementId,
  );

  const ouvrirDesignation = () => {
    setNouveauChefId(
      chefActuel?.id.toString() ?? chefsEligibles[0]?.id.toString() ?? "",
    );
    setErreurAction("");
    setChefOuvert(true);
  };

  const designerChef = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!departement || !nouveauChefId) return;

    setEnregistrement(true);
    setErreurAction("");
    try {
      const departementMisAJour = await designerChefDepartement(
        departement.id,
        {
          employeId: Number(nouveauChefId),
        },
      );
      setDepartement(departementMisAJour);
      setChefOuvert(false);
      setEmployes(await getEmployes());
    } catch (erreurDesignation: unknown) {
      setErreurAction(
        erreurDesignation instanceof Error
          ? erreurDesignation.message
          : "Impossible de désigner le chef.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const enregistrerDepartement = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!departement) return;
    const nomNormalise = nom.trim();
    if (!nomNormalise) {
      setErreurNom("Le nom du département est obligatoire.");
      return;
    }

    setEnregistrement(true);
    setErreurAction("");
    try {
      const departementMisAJour = await modifierDepartement(departement.id, {
        nom: nomNormalise,
        description: description.trim() || null,
      });
      setDepartement(departementMisAJour);
      setNom(departementMisAJour.nom);
      setDescription(departementMisAJour.description ?? "");
      setErreurNom("");
    } catch (erreurModification: unknown) {
      setErreurAction(
        erreurModification instanceof Error
          ? erreurModification.message
          : "Impossible de modifier le département.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const rafraichirEmployes = async () => {
    const [departementCharge, employesCharges] = await Promise.all([
      getDepartement(departementId),
      getEmployes(),
    ]);
    setDepartement(departementCharge);
    setEmployes(employesCharges);
  };

  const ajouterMembre = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!departement || !employeSelectionne) return;
    const employe = employesDisponibles.find(
      (candidat) => candidat.id === Number(employeSelectionne),
    );
    if (!employe) return;

    setEnregistrement(true);
    setErreurAction("");
    try {
      await modifierEmploye(employe.id, {
        ...versEmployeInput(employe),
        departementId: departement.id,
      });
      await rafraichirEmployes();
      setAjoutOuvert(false);
      setEmployeSelectionne("");
    } catch (erreurAjout: unknown) {
      setErreurAction(
        erreurAjout instanceof Error
          ? erreurAjout.message
          : "Impossible d’ajouter le membre.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const retirerMembre = async () => {
    if (!employeARetirer) return;
    setEnregistrement(true);
    setErreurAction("");
    try {
      await modifierEmploye(employeARetirer.id, {
        ...versEmployeInput(employeARetirer),
        departementId: null,
      });
      await rafraichirEmployes();
      setEmployeARetirer(null);
    } catch (erreurRetrait: unknown) {
      setErreurAction(
        erreurRetrait instanceof Error
          ? erreurRetrait.message
          : "Impossible de retirer le membre.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const supprimerEmployeSelectionne = async () => {
    if (!employeASupprimer) return;
    setEnregistrement(true);
    setErreurAction("");
    try {
      await supprimerEmploye(employeASupprimer.id);
      await rafraichirEmployes();
      setEmployeASupprimer(null);
    } catch (erreurSuppression: unknown) {
      setErreurAction(
        erreurSuppression instanceof Error
          ? erreurSuppression.message
          : "Impossible de supprimer l’employé.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  return (
    <PersonnelLayout
      sectionActive="departements"
      afficherEntete={false}
      classeShell="departement-detail-shell"
    >
      <section className="departement-detail-page" aria-label="Fiche du département">
        <Link to="/departements" className="departement-detail-back">
          ‹ Retour
        </Link>

        {chargement && (
          <p className="departement-detail-feedback" role="status">
            Chargement du département…
          </p>
        )}
        {erreurAffichee && (
          <p className="departement-detail-feedback departement-detail-error" role="alert">
            {erreurAffichee}
          </p>
        )}

        {departement && (
          <>
            <header className="departement-detail-heading">
              <div>
                <h1>{departement.nom.toLocaleUpperCase()}</h1>
                <p>
                  Fiche du département ·{" "}
                  {modeModification ? "Modification" : "Lecture seule"}
                </p>
              </div>
              <div className="departement-detail-actions">
                <button
                  type="button"
                  className="departement-detail-chief-button"
                  onClick={ouvrirDesignation}
                  disabled={chefsEligibles.length === 0}
                >
                  Désigner un nouveau chef
                </button>
                {chefsEligibles.length === 0 && (
                  <p>
                    Aucun employé de type Chef de département n’est affecté.
                    Créez d’abord sa fiche et affectez-la à ce département.
                  </p>
                )}
              </div>
            </header>

            {erreurAction && (
              <p className="departement-detail-action-error" role="alert">
                {erreurAction}
              </p>
            )}

            <section
              className="departement-detail-summary"
              aria-label="Informations du département"
            >
              <div>
                <h2>Description</h2>
                {modeModification ? (
                  <form
                    className="departement-detail-edit"
                    onSubmit={(event) => void enregistrerDepartement(event)}
                  >
                    <label>
                      Nom
                      <input
                        required
                        value={nom}
                        onChange={(event) => {
                          setNom(event.target.value);
                          setErreurNom("");
                        }}
                      />
                    </label>
                    {erreurNom && (
                      <p className="departement-detail-field-error" role="alert">
                        {erreurNom}
                      </p>
                    )}
                    <label>
                      Description
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                      />
                    </label>
                    <Bouton type="submit" disabled={enregistrement}>
                      {enregistrement ? "Enregistrement…" : "ENREGISTRER"}
                    </Bouton>
                  </form>
                ) : (
                  <p>{departement.description || "Aucune description renseignée."}</p>
                )}
              </div>
              <div>
                <h2>Chef</h2>
                <p>
                  {chefActuel
                    ? `${chefActuel.prenom} ${chefActuel.nom}`
                    : "Aucun chef désigné"}
                </p>
              </div>
            </section>

            <div className="departement-detail-panels">
              <section className="departement-detail-panel" aria-label="Employés">
                <div className="departement-detail-panel-heading">
                  <h2>Employés</h2>
                  {modeModification ? (
                    <button
                      type="button"
                      className="departement-detail-add-member"
                      onClick={() => {
                        setEmployeSelectionne(
                          employesDisponibles[0]?.id.toString() ?? "",
                        );
                        setAjoutOuvert(true);
                      }}
                      disabled={employesDisponibles.length === 0}
                    >
                      Ajouter un membre
                    </button>
                  ) : (
                    <Link to={`/departements/${departement.id}/membres`}>
                      Gérer les membres
                    </Link>
                  )}
                </div>
                <table className="departement-detail-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Matricule</th>
                      <th>Grade</th>
                      {modeModification && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {membres.map((employe) => (
                      <tr key={employe.id}>
                        <td>{`${employe.prenom} ${employe.nom}`}</td>
                        <td>{employe.matricule || "—"}</td>
                        <td>{employe.grade || "—"}</td>
                        {modeModification && (
                          <td className="departement-detail-member-actions">
                            <button
                              type="button"
                              onClick={() => setEmployeARetirer(employe)}
                            >
                              Retirer
                            </button>
                            <button
                              type="button"
                              className="departement-detail-delete-member"
                              onClick={() => setEmployeASupprimer(employe)}
                            >
                              Supprimer
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                    {!chargement && membres.length === 0 && (
                      <tr>
                        <td
                          colSpan={modeModification ? 4 : 3}
                          className="departement-detail-empty"
                        >
                          Aucun employé n’est affecté à ce département.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </section>

              <section className="departement-detail-panel" aria-label="Affaires">
                <div className="departement-detail-panel-heading">
                  <h2>Affaires</h2>
                  <Link to={`/departements/${departement.id}/equipe`}>
                    Voir l’équipe d’officiers
                  </Link>
                </div>
                <table className="departement-detail-table departement-detail-cases">
                  <thead>
                    <tr>
                      <th>Référence</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={2} className="departement-detail-empty">
                        Aucune affaire associée à ce département.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>
            </div>
          </>
        )}
      </section>

      {modeModification && ajoutOuvert && departement && (
        createPortal(
          <div
            className="departement-members-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !enregistrement) {
                setAjoutOuvert(false);
              }
            }}
          >
            <form
              className="departement-members-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="departement-detail-ajout-titre"
              onSubmit={(event) => void ajouterMembre(event)}
            >
              <h2 id="departement-detail-ajout-titre">Ajouter un membre</h2>
              <label>
                Employé
                <select
                  required
                  value={employeSelectionne}
                  onChange={(event) =>
                    setEmployeSelectionne(event.target.value)
                  }
                  disabled={enregistrement}
                >
                  {employesDisponibles.map((employe) => (
                    <option value={employe.id} key={employe.id}>
                      {employe.prenom} {employe.nom} · {employe.grade}
                    </option>
                  ))}
                </select>
              </label>
              <div className="departement-members-dialog-actions">
                <Bouton
                  variante="secondaire"
                  onClick={() => setAjoutOuvert(false)}
                  disabled={enregistrement}
                >
                  Annuler
                </Bouton>
                <Bouton type="submit" disabled={enregistrement}>
                  {enregistrement ? "Enregistrement…" : "Ajouter"}
                </Bouton>
              </div>
            </form>
          </div>,
          document.body,
        )
      )}

      {modeModification && (
        <FenetreConfirmation
          ouverte={employeARetirer !== null}
          texte={
            employeARetirer
              ? `Retirer ${employeARetirer.prenom} ${employeARetirer.nom} de ce département ?`
              : ""
          }
          onConfirmer={() => void retirerMembre()}
          onAnnuler={() => setEmployeARetirer(null)}
        />
      )}

      {modeModification && (
        <FenetreConfirmation
          ouverte={employeASupprimer !== null}
          texte={
            employeASupprimer
              ? `Supprimer définitivement ${employeASupprimer.prenom} ${employeASupprimer.nom} ?`
              : ""
          }
          onConfirmer={() => void supprimerEmployeSelectionne()}
          onAnnuler={() => setEmployeASupprimer(null)}
          danger
        />
      )}

      {chefOuvert &&
        departement &&
        createPortal(
          <div
            className="departement-members-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !enregistrement) {
                setChefOuvert(false);
              }
            }}
          >
            <form
              className="departement-members-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="departement-detail-chef-title"
              onSubmit={(event) => void designerChef(event)}
            >
              <h2 id="departement-detail-chef-title">Désigner un chef</h2>
              <label>
                Département
                <input value={departement.nom} readOnly />
              </label>
              <label>
                Chef actuel
                <input
                  value={
                    chefActuel
                      ? `${chefActuel.prenom} ${chefActuel.nom}`
                      : "Aucun"
                  }
                  readOnly
                />
              </label>
              <label>
                Nouveau chef
                <select
                  required
                  value={nouveauChefId}
                  onChange={(event) => setNouveauChefId(event.target.value)}
                  disabled={enregistrement}
                >
                  {chefsEligibles.map((employe) => (
                    <option value={employe.id} key={employe.id}>
                      {employe.prenom} {employe.nom}
                    </option>
                  ))}
                </select>
              </label>
              <div className="departement-members-dialog-actions">
                <Bouton
                  variante="secondaire"
                  onClick={() => setChefOuvert(false)}
                  disabled={enregistrement}
                >
                  Annuler
                </Bouton>
                <Bouton type="submit" disabled={enregistrement}>
                  {enregistrement ? "Enregistrement…" : "Confirmer"}
                </Bouton>
              </div>
            </form>
          </div>,
          document.body,
        )}
    </PersonnelLayout>
  );
}
