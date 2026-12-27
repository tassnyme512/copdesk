import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { lireAffaire } from '@/services/affairesService';
import type { AffaireDetail } from '@/services/affairesService';
import { ErreurApi } from '@/services/api';

/** Charge l'affaire dont le numéro est dans l'adresse. « erreur » est la clé d'un texte de fr.json. */
export function useAffaire() {
  const { id } = useParams();
  const [affaire, setAffaire] = useState<AffaireDetail | null>(null);
  const [erreur, setErreur] = useState('');

  const recharger = useCallback(
    () => lireAffaire(Number(id)).then(setAffaire),
    [id],
  );

  useEffect(() => {
    recharger()
      .catch((e) => {
        const statut = e instanceof ErreurApi ? e.statut : 0;
        if (statut === 403) setErreur('affaires.detail.interdite');
        else if (statut === 404) setErreur('affaires.detail.introuvable');
        else setErreur('affaires.detail.erreur');
      });
  }, [recharger]);

  return { affaire, setAffaire, recharger, erreur };
}
