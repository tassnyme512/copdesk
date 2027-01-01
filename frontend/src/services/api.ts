/** Où le navigateur garde le jeton JWT reçu à la connexion (partagé par tous les onglets). */
const CLE_JETON = 'copdesk.jeton';

export const lireJeton = (): string | null => localStorage.getItem(CLE_JETON);
export const enregistrerJeton = (jeton: string) => localStorage.setItem(CLE_JETON, jeton);
export const oublierJeton = () => localStorage.removeItem(CLE_JETON);

/** Tous les appels au backend passent par cette fonction. */
export async function api<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const entetes = entetesAvecJeton(options);
  if (options.body) entetes.set('Content-Type', 'application/json');

  const reponse = await fetch(`/api${chemin}`, { ...options, headers: entetes });
  if (!reponse.ok) throw new ErreurApi(reponse.status, await lireDetail(reponse));

  const texte = await reponse.text();
  return (texte ? JSON.parse(texte) : undefined) as T;
}

/**
 * Sécurité JWT (cours, séance 9) : chaque appel envoie « Authorization: Bearer <jeton> ».
 * Sans jeton valide, le backend répond 401 ; sans le bon rôle, 403.
 */
export function entetesAvecJeton(options: RequestInit = {}): Headers {
  const entetes = new Headers(options.headers);
  const jeton = lireJeton();
  if (jeton) entetes.set('Authorization', `Bearer ${jeton}`);
  return entetes;
}

export class ErreurApi extends Error {
  readonly statut: number;

  constructor(statut: number, detail?: string) {
    super(detail || `Erreur ${statut}`);
    this.statut = statut;
  }
}

async function lireDetail(reponse: Response): Promise<string | undefined> {
  const texte = await reponse.text();
  try {
    return (JSON.parse(texte) as { detail?: string }).detail;
  } catch {
    return texte || undefined;
  }
}

/** Comme fetch(), avec le jeton JWT : sans lui, le backend répond 401. */
export async function fetchSecurise(url: string, options: RequestInit = {}): Promise<Response> {
  return fetch(url, { ...options, headers: entetesAvecJeton(options) });
}
