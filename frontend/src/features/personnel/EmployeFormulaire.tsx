import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Bouton } from "@/shared/ui";
import {
  creerEmploye,
  getEmploye,
  modifierEmploye,
  versEmployeInput,
  type EmployeInput,
  type EmployeType,
} from "@/services/employeService";
import {
  getDepartements,
  type Departement,
} from "@/services/departementService";
import { PersonnelLayout } from "./PersonnelLayout";

const typesEmploye: { value: EmployeType; label: string }[] = [
  { value: "OFFICIER", label: "Officier" },
  { value: "ADMINISTRATEUR", label: "Administrateur" },
  { value: "CHEF_DEPARTEMENT", label: "Chef de département" },
  { value: "CHEF_COMMISSARIAT", label: "Chef de commissariat" },
];

const formulaireVide: EmployeInput = {
  matricule: "",
  nom: "",
  prenom: "",
  email: null,
  telephone: null,
  grade: "",
  dateEmbauche: null,
  departementId: null,
  type: "OFFICIER",
  specialite: null,
  niveauAcces: null,
};

export function EmployeFormulaire(): ReactElement {
  const { id } = useParams();
  const navigate = useNavigate();
  const employeId = id === undefined ? null : Number(id);
  const modification = employeId !== null;
  const [formulaire, setFormulaire] = useState<EmployeInput>(formulaireVide);
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [chargement, setChargement] = useState(modification);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    const charger = async () => {
      try {
        const departementsCharges = await getDepartements();
        if (!actif) return;
        setDepartements(departementsCharges);

        if (employeId !== null) {
          if (!Number.isInteger(employeId) || employeId <= 0) {
            throw new Error("Identifiant d’employé invalide.");
          }
          const employe = await getEmploye(employeId);
          if (!actif) return;
          setFormulaire(versEmployeInput(employe));
        }
      } catch (erreurChargement) {
        if (actif) {
          setErreur(
            erreurChargement instanceof Error
              ? erreurChargement.message
              : "Impossible de charger le formulaire.",
          );
        }
      } finally {
        if (actif) setChargement(false);
      }
    };

    void charger();
    return () => {
      actif = false;
    };
  }, [employeId]);

  const changerChamp = <K extends keyof EmployeInput>(
    champ: K,
    valeur: EmployeInput[K],
  ) => {
    setFormulaire((courant) => ({ ...courant, [champ]: valeur }));
  };

  const enregistrer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEnregistrement(true);
    setErreur("");

    try {
      const donnees: EmployeInput = {
        ...formulaire,
        matricule: formulaire.matricule.trim(),
        nom: formulaire.nom.trim(),
        prenom: formulaire.prenom.trim(),
        email: formulaire.email?.trim() || null,
        telephone: formulaire.telephone?.trim() || null,
        grade: formulaire.grade.trim(),
      };
      const employe = modification
        ? await modifierEmploye(employeId!, donnees)
        : await creerEmploye(donnees);
      navigate(`/employes/${employe.id}`, {
        state: {
          message:
            modification
              ? "Les modifications de l’employé ont été enregistrées."
              : "L’employé a été créé avec succès.",
        },
      });
    } catch (erreurEnregistrement) {
      setErreur(
        erreurEnregistrement instanceof Error
          ? erreurEnregistrement.message
          : "Impossible d’enregistrer l’employé.",
      );
    } finally {
      setEnregistrement(false);
    }
  };

  const titre = modification ? "MODIFIER L’EMPLOYÉ" : "NOUVEL EMPLOYÉ";

  return (
    <PersonnelLayout
      titre={titre}
      description="Informations de l’employé et affectation"
    >
      <section className="employe-form-card" aria-label={titre}>
        <h2>{titre}</h2>
        <p>Renseignez les informations de l’employé.</p>

        {chargement && (
          <p className="employe-form-message">Chargement du formulaire…</p>
        )}
        {erreur && (
          <p className="employe-form-error" role="alert">
            {erreur}
          </p>
        )}

        {!chargement && !erreur && (
          <form
            className="employe-form"
            onSubmit={(event) => void enregistrer(event)}
          >
            <label>
              Matricule
              <input
                autoComplete="off"
                required
                value={formulaire.matricule}
                onChange={(event) =>
                  changerChamp("matricule", event.target.value)
                }
                disabled={enregistrement}
              />
            </label>

            <label>
              Type d’employé
              <select
                required
                value={formulaire.type}
                onChange={(event) => {
                  const type = event.target.value as EmployeType;
                  setFormulaire((courant) => ({
                    ...courant,
                    type,
                    departementId:
                      type === "CHEF_DEPARTEMENT"
                        ? courant.departementId
                        : null,
                  }));
                }}
                disabled={modification || enregistrement}
              >
                {typesEmploye.map((type) => (
                  <option value={type.value} key={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <small>Ce type d’employé ne définit pas le rôle de son compte.</small>
            </label>

            <label>
              Nom
              <input
                autoComplete="family-name"
                required
                value={formulaire.nom}
                onChange={(event) => changerChamp("nom", event.target.value)}
                disabled={enregistrement}
              />
            </label>

            <label>
              Prénom
              <input
                autoComplete="given-name"
                required
                value={formulaire.prenom}
                onChange={(event) =>
                  changerChamp("prenom", event.target.value)
                }
                disabled={enregistrement}
              />
            </label>

            <label>
              Grade
              <input
                required
                value={formulaire.grade}
                onChange={(event) => changerChamp("grade", event.target.value)}
                disabled={enregistrement}
                placeholder="Ex. Officier"
              />
            </label>

            {(modification || formulaire.type === "CHEF_DEPARTEMENT") && (
              <label>
                Département
                <select
                  required={
                    !modification && formulaire.type === "CHEF_DEPARTEMENT"
                  }
                  value={formulaire.departementId ?? ""}
                  onChange={(event) =>
                    changerChamp(
                      "departementId",
                      event.target.value ? Number(event.target.value) : null,
                    )
                  }
                  disabled={enregistrement}
                >
                  <option value="">Aucun département</option>
                  {departements.map((departement) => (
                    <option key={departement.id} value={departement.id}>
                      {departement.nom}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!modification && formulaire.type === "CHEF_DEPARTEMENT" && (
              <p className="employe-form-wide">
                La nomination sera enregistrée à la création. Si ce département
                a déjà un chef, il sera remplacé.
              </p>
            )}

            <label className="employe-form-wide">
              Email
              <input
                autoComplete="email"
                type="email"
                value={formulaire.email ?? ""}
                onChange={(event) =>
                  changerChamp("email", event.target.value || null)
                }
                disabled={enregistrement}
              />
            </label>

            <label>
              Téléphone
              <input
                autoComplete="tel"
                type="tel"
                value={formulaire.telephone ?? ""}
                onChange={(event) =>
                  changerChamp("telephone", event.target.value || null)
                }
                disabled={enregistrement}
              />
            </label>

            <label>
              Date d’embauche
              <input
                type="date"
                value={formulaire.dateEmbauche ?? ""}
                onChange={(event) =>
                  changerChamp("dateEmbauche", event.target.value || null)
                }
                disabled={enregistrement}
              />
            </label>

            {modification && formulaire.type === "OFFICIER" && (
              <label>
                Spécialité
                <input
                  value={formulaire.specialite ?? ""}
                  onChange={(event) =>
                    changerChamp("specialite", event.target.value || null)
                  }
                  disabled={enregistrement}
                />
              </label>
            )}

            {modification && formulaire.type === "ADMINISTRATEUR" && (
              <label>
                Niveau d’accès
                <input
                  value={formulaire.niveauAcces ?? ""}
                  onChange={(event) =>
                    changerChamp("niveauAcces", event.target.value || null)
                  }
                  disabled={enregistrement}
                />
              </label>
            )}

            <div className="employe-form-actions employe-form-wide">
              <Link to="/employes" className="employe-form-cancel">
                Annuler
              </Link>
              <Bouton
                type="submit"
                className="employe-form-submit"
                disabled={enregistrement}
              >
                {enregistrement ? "ENREGISTREMENT…" : "ENREGISTRER"}
              </Bouton>
            </div>
          </form>
        )}
      </section>
    </PersonnelLayout>
  );
}
