import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import i18n from 'i18next';
import { ErreurApi } from '@/services/api';
import { lireUtilisateur, seConnecter, seDeconnecter } from '@/services/authService';
import type { Utilisateur } from '@/services/authService';

interface EtatAuth {
  /** null = personne n'est connecté. */
  utilisateur: Utilisateur | null;
  /** true tant qu'on demande au backend si une session est déjà ouverte. */
  chargement: boolean;
  connecter: (login: string, motDePasse: string) => Promise<Utilisateur>;
  deconnecter: () => Promise<void>;
}

const ContexteAuth = createContext<EtatAuth | null>(null);

/**
 * Garde en mémoire la personne connectée, pour toute l'application (tâche 1.6).
 * Au chargement de la page, demande GET /api/auth/moi : si la session existe encore,
 * l'utilisateur reste connecté après un rechargement.
 */
export function FournisseurAuth({ children }: { children: ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    lireUtilisateur()
      .then(appliquer)
      .catch(() => setUtilisateur(null))
      .finally(() => setChargement(false));
  }, []);

  // Tous les onglets partagent la même session. Si une autre personne s'est connectée (ou si la session
  // est fermée) dans un autre onglet, celui-ci repart de zéro au lieu de garder l'ancien nom et l'ancien rôle.
  const login = utilisateur?.login;
  useEffect(() => {
    if (!login) return;
    const recommencer = () => window.location.replace('/connexion'); // connecté : /connexion mène à l'accueil du rôle
    const verifier = () => {
      lireUtilisateur()
        .then((u) => {
          if (u.login !== login) recommencer();
        })
        .catch((e) => {
          if (e instanceof ErreurApi && e.statut === 401) recommencer();
        });
    };
    window.addEventListener('focus', verifier);
    return () => window.removeEventListener('focus', verifier);
  }, [login]);

  function appliquer(u: Utilisateur) {
    setUtilisateur(u);
    void i18n.changeLanguage(u.langue);
  }

  const connecter = useCallback(async (login: string, motDePasse: string) => {
    const u = await seConnecter(login, motDePasse);
    appliquer(u);
    return u;
  }, []);

  const deconnecter = useCallback(async () => {
    try {
      await seDeconnecter();
    } finally {
      // Rechargement complet, sans passer par RouteProtegee qui retiendrait la page quittée :
      // la personne suivante arrive sur son accueil, sans les données de la précédente.
      window.location.replace('/connexion');
    }
  }, []);

  const valeur = useMemo(
    () => ({ utilisateur, chargement, connecter, deconnecter }),
    [utilisateur, chargement, connecter, deconnecter],
  );
  return <ContexteAuth.Provider value={valeur}>{children}</ContexteAuth.Provider>;
}

/** À utiliser dans n'importe quel écran : `const { utilisateur } = useAuth();` */
export function useAuth(): EtatAuth {
  const contexte = useContext(ContexteAuth);
  if (!contexte) throw new Error('useAuth doit être utilisé dans <FournisseurAuth>.');
  return contexte;
}
