/** Tous les appels au backend passent par cette fonction. */
export async function api<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const entetes = await entetesAvecCsrf(options);
  if (options.body) entetes.set('Content-Type', 'application/json');

  const reponse = await fetch(`/api${chemin}`, { ...options, headers: entetes });
  if (!reponse.ok) throw new ErreurApi(reponse.status, await lireDetail(reponse));

  const texte = await reponse.text();
  return (texte ? JSON.parse(texte) : undefined) as T;
}

/**
 * Protection CSRF (tâche 1.3) : chaque POST, PUT ou DELETE renvoie le cookie XSRF-TOKEN
 * dans l'en-tête X-XSRF-TOKEN, sinon le backend répond 403.
 *
 * Un service qui appelle fetch() lui-même peut faire :
 * `fetch(url, { method: 'POST', headers: await entetesAvecCsrf(), body })`.
 */
export async function entetesAvecCsrf(options: RequestInit = {}): Promise<Headers> {
  const entetes = new Headers(options.headers);
  const methode = (options.method ?? 'GET').toUpperCase();
  if (methode === 'GET' || methode === 'HEAD') return entetes;

  let jeton = lireCookie('XSRF-TOKEN');
  if (!jeton) {
    // Le cookie manque (premier POST, ou juste après une connexion) : on le demande.
    await fetch('/api/auth/csrf');
    jeton = lireCookie('XSRF-TOKEN');
  }
  if (jeton) entetes.set('X-XSRF-TOKEN', jeton);
  return entetes;
}

function lireCookie(nom: string): string | null {
  const morceau = document.cookie.split('; ').find((c) => c.startsWith(`${nom}=`));
  return morceau ? decodeURIComponent(morceau.slice(nom.length + 1)) : null;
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

/** Comme fetch(), avec le jeton CSRF : sans lui, le backend refuse POST, PUT et DELETE. */
export async function fetchSecurise(url: string, options: RequestInit = {}): Promise<Response> {
  return fetch(url, { ...options, headers: await entetesAvecCsrf(options) });
}
