import { fetchSecurise } from "./api";
export type EmployeType =
  | "OFFICIER"
  | "ADMINISTRATEUR"
  | "CHEF_DEPARTEMENT"
  | "CHEF_COMMISSARIAT";

export interface Employe {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  email: string | null;
  telephone: string | null;
  grade: string;
  dateEmbauche: string | null;
  type?: EmployeType;
  departement: {
    id: number;
    nom: string;
  } | null;
  fonction?: string | null;
  niveauAcces?: string | null;
  specialite?: string | null;
  dateNomination?: string | null;
}

export interface EmployeInput {
  matricule: string;
  nom: string;
  prenom: string;
  email: string | null;
  telephone: string | null;
  grade: string;
  dateEmbauche: string | null;
  departementId: number | null;
  type: EmployeType;
  specialite: string | null;
  niveauAcces: string | null;
}

export function versEmployeInput(employe: Employe): EmployeInput {
  const type =
    employe.type ??
    (employe.fonction !== undefined
      ? "CHEF_DEPARTEMENT"
      : employe.niveauAcces !== undefined
        ? "ADMINISTRATEUR"
        : employe.dateNomination !== undefined
          ? "CHEF_COMMISSARIAT"
          : "OFFICIER");

  return {
    matricule: employe.matricule,
    nom: employe.nom,
    prenom: employe.prenom,
    email: employe.email,
    telephone: employe.telephone,
    grade: employe.grade,
    dateEmbauche: employe.dateEmbauche,
    departementId: employe.departement?.id ?? null,
    type,
    specialite: type === "OFFICIER" ? employe.specialite ?? null : null,
    niveauAcces: type === "ADMINISTRATEUR"
      ? employe.niveauAcces ?? null
      : null,
  };
}

const API_URL = "/api/employes";

async function verifierReponse(
  response: Response,
  messageParDefaut: string,
): Promise<void> {
  if (response.ok) return;
  if (response.status === 405) {
    throw new Error(
      "Le backend actif ne reconnaît pas encore cette action. Redémarrez le serveur backend.",
    );
  }

  const texte = await response.text();
  if (!texte) throw new Error(messageParDefaut);

  let erreur: unknown;
  try {
    erreur = JSON.parse(texte);
  } catch {
    throw new Error(texte);
  }

  if (typeof erreur === "object" && erreur !== null) {
    if ("detail" in erreur && typeof erreur.detail === "string") {
      throw new Error(erreur.detail);
    }
    if ("message" in erreur && typeof erreur.message === "string") {
      throw new Error(erreur.message);
    }
    if ("error" in erreur && typeof erreur.error === "string") {
      throw new Error(erreur.error);
    }
  }

  throw new Error(texte);
}

export async function getEmployes(): Promise<Employe[]> {
  const response = await fetchSecurise(API_URL);
  await verifierReponse(response, "Impossible de charger les employés.");
  return response.json();
}

export async function getEmploye(id: number): Promise<Employe> {
  const response = await fetchSecurise(`${API_URL}/${id}`);
  await verifierReponse(response, "Impossible de charger cet employé.");
  return response.json();
}

export async function creerEmploye(
  employe: EmployeInput,
): Promise<Employe> {
  const response = await fetchSecurise(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(employe),
  });
  await verifierReponse(response, "Impossible de créer l'employé.");
  return response.json();
}

export async function modifierEmploye(
  id: number,
  employe: EmployeInput,
): Promise<Employe> {
  const response = await fetchSecurise(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(employe),
  });
  await verifierReponse(response, "Impossible de modifier l'employé.");
  return response.json();
}

export async function supprimerEmploye(id: number): Promise<void> {
  const response = await fetchSecurise(`${API_URL}/${id}`, { method: "DELETE" });
  await verifierReponse(response, "Impossible de supprimer l'employé.");
}
