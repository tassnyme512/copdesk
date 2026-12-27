import { useEffect, useState } from 'react';
import { listerDemandes } from '@/services/cooperationService';
import type { Demande } from '@/services/cooperationService';

/** Les demandes d'un sens (envoyées ou reçues) de mon commissariat. */
export function useDemandes(sens: Demande['sens']) {
  const [etat, setEtat] = useState({ chargement: true, demandes: [] as Demande[], erreur: false });

  useEffect(() => {
    listerDemandes()
      .then((liste) => setEtat({ chargement: false, demandes: liste.filter((d) => d.sens === sens), erreur: false }))
      .catch(() => setEtat({ chargement: false, demandes: [], erreur: true }));
  }, [sens]);

  /** Remplace une demande par la version renvoyée par le serveur. */
  const remplacer = (demande: Demande) =>
    setEtat((e) => ({ ...e, demandes: e.demandes.map((d) => (d.id === demande.id ? demande : d)) }));

  /** Ajoute en tête une demande qui vient d'être envoyée. */
  const ajouter = (demande: Demande) => setEtat((e) => ({ ...e, demandes: [demande, ...e.demandes] }));

  return {
    demandes: etat.demandes,
    chargement: etat.chargement,
    erreur: etat.erreur,
    remplacer,
    ajouter,
  };
}
