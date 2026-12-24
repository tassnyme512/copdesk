import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactElement } from "react";
import { Link, useParams } from "react-router";
import { createPortal } from "react-dom";
import { Bouton, FenetreConfirmation } from "@/shared/ui";
import {
  designerChefDepartement,
  getDepartement,
  type Departement,
} from "@/services/departementService";
import {
  getEmployes,
  modifierEmploye,
  versEmployeInput,
  type Employe,
} from "@/services/employeService";
import { PersonnelLayout } from "./PersonnelLayout";

function chargerDonnees(departementId: number) {
  return Promise.all([
    getDepartement(departementId),
    getEmployes(),
  ]);
}

export function DepartementMembres(): ReactElement {
  const { id } = useParams();
  const departementId = Number(id);
  const identifiantValide =
    Number.isInteger(departementId) && departementId > 0;
  const [departement, setDepartement] = useState<Departement | null>(null);
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurAction, setErreurAction] = useState("");
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [chefOuvert, setChefOuvert] = useState(false);
  const [employeSelectionne, setEmployeSelectionne] = useState("");
  const [nouveauChefId, setNouveauChefId] = useState("");
  const [employeARetirer, setEmployeARetirer] = useState<Employe | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);

  const rafraichir = useCallback(async () => {
    if (!identifiantValide) return;
    try {
      const [departementCharge, employesCharges] =
        await chargerDonnees(departementId);
      setDepartement(departementCharge);
      setEmployes(employesCharges);
    } catch (erreurChargement) {
      setErreur(
        erreurChargement instanceof Error
          ? erreurChargement.message
          : "Impossible de charger les membres du département.",
      );
    } finally {
      setChargement(false);
    }
  }, [departementId, identifiantValide]);

  useEffect(() => {
    if (!identifiantValide) return;
    let actif = true;

    chargerDonnees(departementId)
      .then(([departementCharge, employesCharges]) => {
        if (!actif) return;
        setDepartement(departementCharge);
        setEmployes(employesCharges);
      })
      .catch((erreurChargement) => {
        if (actif) {
          setErreur(
            erreurChargement instanceof Error
              ? erreurChargement.message
              : "Impossible de charger les membres du département.",
          );
        }
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [departementId, identifiantValide]);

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

  const ajouterMembre = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const employe = employesDisponibles.find(
      (candidat) => candidat.id === Number(employeSelectionne),
    );
    if (!employe || !departement) return;

    setEnregistrement(true);
    setErreur("");
    setErreurAction("");
    try {
      await modifierEmploye(employe.id, {
        ...versEmployeInput(employe),
        departementId: departement.id,
      });
      await rafraichir();
      setAjoutOuvert(false);
      setEmployeSelectionne("");
    } catch (erreurAjout) {
      setErreurAction(
        erreurAjout instanceof Error
          ? erreurAjout.message
          : "Impossible d’ajouter ce membre.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const retirerMembre = async () => {
    if (!employeARetirer) return;
    setEnregistrement(true);
    setErreur("");
    setErreurAction("");
    try {
      await modifierEmploye(employeARetirer.id, {
        ...versEmployeInput(employeARetirer),
        departementId: null,
      });
      await rafraichir();
      setEmployeARetirer(null);
    } catch (erreurRetrait) {
      setErreurAction(
        erreurRetrait instanceof Error
          ? erreurRetrait.message
          : "Impossible de retirer ce membre.",
      );
      setEmployeARetirer(null);
    } finally {
      setEnregistrement(false);
    }
  };

  const designerChef = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!departement || !nouveauChefId) return;

    setEnregistrement(true);
    setErreur("");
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
    } catch (erreurDesignation) {
      setErreurAction(
        erreurDesignation instanceof Error
          ? erreurDesignation.message
          : "Impossible de désigner le chef.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const ouvrirDesignation = () => {
    setNouveauChefId(
      chefActuel?.id.toString() ?? chefsEligibles[0]?.id.toString() ?? "",
    );
    setErreurAction("");
    setChefOuvert(true);
  };
  const erreurAffichee = identifiantValide
    ? erreur
    : "Identifiant de département invalide.";

  return (
    <PersonnelLayout
      titre="MEMBRES DU DÉPARTEMENT"
      description={
        departement?.description ?? "Organisation du commissariat et affectation du personnel"
      }
    >
      <section
        className="departement-membres-card"
        aria-label="Membres du département"
      >
        {identifiantValide && chargement && <p>Chargement des membres…</p>}
        {erreurAffichee && (
          <p className="employe-form-error" role="alert">
            {erreurAffichee}
          </p>
        )}
        {erreurAction && (
          <p className="employe-form-error" role="alert">
            {erreurAction}
          </p>
        )}
        {departement && !erreurAffichee && (
          <>
            <h2>{departement.nom.toLocaleUpperCase()}</h2>
            <p className="departement-membres-description">
              {departement.description || "Membres, grades et affectations"}
            </p>
            <p className="departement-membres-count">
              Membres · {membres.length}
            </p>
            <div className="departement-membres-list">
              {membres.map((employe) => (
                <div className="departement-membres-row" key={employe.id}>
                  <span>{`${employe.prenom} ${employe.nom}`}</span>
                  <span>{employe.grade}</span>
                  <span className="departement-membre-actions">
                    {employe.id === departement.chefDepartementId && (
                      <span className="departement-chef-badge">Chef</span>
                    )}
                    <button
                      type="button"
                      className="departement-membre-retirer"
                      onClick={() => setEmployeARetirer(employe)}
                      title={`Retirer ${employe.prenom} ${employe.nom}`}
                    >
                      Retirer
                    </button>
                  </span>
                </div>
              ))}
              {!chargement && membres.length === 0 && (
                <p>Aucun employé n’est encore affecté à ce département.</p>
              )}
            </div>

            <div className="departement-membres-actions">
              <Bouton
                className="departement-membres-add"
                onClick={() => {
                  setErreurAction("");
                  setEmployeSelectionne(employesDisponibles[0]?.id.toString() ?? "");
                  setAjoutOuvert(true);
                }}
                disabled={employesDisponibles.length === 0}
              >
                AJOUTER UN MEMBRE
              </Bouton>
              <Bouton
                variante="secondaire"
                onClick={ouvrirDesignation}
                disabled={chefsEligibles.length === 0}
              >
                DÉSIGNER LE CHEF
              </Bouton>
              <Link
                className="departement-membres-edit"
                to={`/departements?modifier=${departement.id}`}
              >
                MODIFIER LE DÉPARTEMENT
              </Link>
            </div>
            {chefsEligibles.length === 0 && (
              <p>
                Aucun employé de type Chef de département n’est affecté.
                Ajoutez d’abord une fiche de ce type.
              </p>
            )}
          </>
        )}
      </section>

      {ajoutOuvert &&
        departement &&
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
            aria-labelledby="ajouter-membre-titre"
            onSubmit={(event) => void ajouterMembre(event)}
          >
            <h2 id="ajouter-membre-titre">AJOUTER UN MEMBRE</h2>
            <label>
              Employé
              <select
                required
                value={employeSelectionne}
                onChange={(event) => setEmployeSelectionne(event.target.value)}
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
                {enregistrement ? "Enregistrement…" : "Confirmer"}
              </Bouton>
            </div>
          </form>
          </div>,
          document.body,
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
            aria-labelledby="designer-chef-titre"
            onSubmit={(event) => void designerChef(event)}
          >
            <h2 id="designer-chef-titre">DÉSIGNER UN CHEF</h2>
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

      {createPortal(
        <FenetreConfirmation
          ouverte={employeARetirer !== null}
          texte={
            employeARetirer
              ? `Retirer ${employeARetirer.prenom} ${employeARetirer.nom} de ce département ?`
              : ""
          }
          onConfirmer={() => void retirerMembre()}
          onAnnuler={() => setEmployeARetirer(null)}
          danger
        />,
        document.body,
      )}
    </PersonnelLayout>
  );
}
