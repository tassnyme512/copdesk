import { fetchSecurise } from "./api";
export interface Departement {
  id: number;
  nom: string;
  description: string | null;
  chefDepartementId?: number | null;
  commissariatId?: number | null;
}

export type DepartementInput = Pick<Departement, "nom" | "description"> & {
  /** Obligatoire à la création : le commissariat du nouveau département. */
  commissariatId?: number | null;
};

export interface CommissariatChoix {
  id: number;
  nom: string;
}

/** Tous les commissariats (administrateur), pour créer un département au bon endroit. */
export async function getCommissariats(): Promise<CommissariatChoix[]> {
  const response = await fetchSecurise("/api/commissariat/tous");
  await verifierReponse(response, "Impossible de charger les commissariats.");
  return response.json();
}
export interface DesignationChefInput {
  employeId: number;
}

export interface OfficierDepartement {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  grade: string;
  email: string | null;
  telephone: string | null;
}

const API_URL = "/api/departements";

async function verifierReponse(response: Response, messageParDefaut: string) {
  if (response.ok) return;
  if (response.status === 405) {
    throw new Error(
      "Le backend actif ne reconnaît pas encore cette action. Redémarrez le serveur backend.",
    );
  }

  const texte = await response.text();
  if (texte) {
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

  throw new Error(messageParDefaut);
}

export async function getDepartements(): Promise<Departement[]> {
  const response = await fetchSecurise(API_URL);
  await verifierReponse(response, "Impossible de charger les départements.");
  return response.json();
}

export async function getDepartement(id: number): Promise<Departement> {
  const response = await fetchSecurise(`${API_URL}/${id}`);
  await verifierReponse(response, "Impossible de charger le département.");
  return response.json();
}

export async function getOfficiersDepartement(
  id: number,
): Promise<OfficierDepartement[]> {
  const response = await fetchSecurise(`${API_URL}/${id}/officiers`);
  await verifierReponse(
    response,
    "Impossible de charger l’équipe du département.",
  );
  return response.json();
}

export async function creerDepartement(
  departement: DepartementInput,
): Promise<Departement> {
  const response = await fetchSecurise(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(departement),
  });
  await verifierReponse(response, "Impossible de créer le département.");
  return response.json();
}

export async function modifierDepartement(
  id: number,
  departement: DepartementInput,
): Promise<Departement> {
  const response = await fetchSecurise(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(departement),
  });
  await verifierReponse(response, "Impossible de modifier le département.");
  return response.json();
}

export async function supprimerDepartement(id: number): Promise<void> {
  const response = await fetchSecurise(`${API_URL}/${id}`, { method: "DELETE" });
  await verifierReponse(response, "Impossible de supprimer le département.");
}

export async function designerChefDepartement(
  id: number,
  designation: DesignationChefInput,
): Promise<Departement> {
  const response = await fetchSecurise(`${API_URL}/${id}/chef`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(designation),
  });
  await verifierReponse(response, "Impossible de désigner le chef.");
  return response.json();
}
