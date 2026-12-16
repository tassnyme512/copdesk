/** Tous les appels au backend passent par cette fonction. */
export async function api<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const entetes = new Headers(options.headers);
  if (options.body) entetes.set('Content-Type', 'application/json');

  const reponse = await fetch(`/api${chemin}`, { ...options, headers: entetes });
  if (!reponse.ok) throw new ErreurApi(reponse.status);

  const texte = await reponse.text();
  return (texte ? JSON.parse(texte) : undefined) as T;
}

export class ErreurApi extends Error {
  readonly statut: number;

  constructor(statut: number) {
    super(`Erreur ${statut}`);
    this.statut = statut;
  }
}
