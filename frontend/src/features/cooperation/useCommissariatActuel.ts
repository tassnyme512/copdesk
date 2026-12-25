import { useState } from 'react';

const CLE = 'copdesk.commissariatActuel';

/**
 * Le commissariat de l'utilisateur, gardé dans le navigateur.
 * Provisoire : quand la connexion (1.6) existera, il viendra du compte connecté.
 */
export function useCommissariatActuel() {
  const [commissariatId, setCommissariatId] = useState<number | null>(() => {
    const valeur = Number(localStorage.getItem(CLE));
    return valeur > 0 ? valeur : null;
  });

  const changer = (id: number) => {
    localStorage.setItem(CLE, String(id));
    setCommissariatId(id);
  };

  return { commissariatId, changer };
}
