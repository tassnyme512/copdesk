import { useEffect, useState } from 'react';
import { listerDemandes } from '@/services/cooperationService';
import type { Demande } from '@/services/cooperationService';

interface Chargees {
  /** Le commissariat pour lequel la liste a été chargée. */
  pour: number | null;
  demandes: Demande[];
  erreur: boolean;
}

/** Les demandes d'un sens (envoyées ou reçues) pour le commissariat choisi. */
export function useDemandes(commissariatId: number | null, sens: Demande['sens']) {
  const [etat, setEtat] = useState<Chargees>({ pour: null, demandes: [], erreur: false });

  useEffect(() => {
    if (commissariatId === null) return;
    let actuel = true;
    listerDemandes(commissariatId)
      .then((liste) => {
        if (actuel) setEtat({ pour: commissariatId, demandes: liste.filter((d) => d.sens === sens), erreur: false });
      })
      .catch(() => {
        if (actuel) setEtat({ pour: commissariatId, demandes: [], erreur: true });
      });
    return () => {
      actuel = false;
    };
  }, [commissariatId, sens]);

  /** Remplace une demande par la version renvoyée par le serveur. */
  const remplacer = (demande: Demande) =>
    setEtat((e) => ({ ...e, demandes: e.demandes.map((d) => (d.id === demande.id ? demande : d)) }));

  /** Ajoute en tête une demande qui vient d'être envoyée. */
  const ajouter = (demande: Demande) => setEtat((e) => ({ ...e, demandes: [demande, ...e.demandes] }));

  return {
    demandes: etat.demandes,
    chargement: etat.pour !== commissariatId,
    erreur: etat.pour === commissariatId && etat.erreur,
    remplacer,
    ajouter,
  };
}
