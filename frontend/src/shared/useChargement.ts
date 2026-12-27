import { useCallback, useEffect, useState } from 'react';

/** Charge des données, et permet de les recharger après une action. */
export function useChargement<T>(charger: () => Promise<T>, cle: unknown = null) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState('');

  const recharger = useCallback(
    () =>
      charger()
        .then((d) => {
          setDonnees(d);
          setErreur('');
        })
        .catch((e: Error) => setErreur(e.message)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cle],
  );

  useEffect(() => {
    void recharger();
  }, [recharger]);

  /** Lance une action, puis recharge. Renvoie false et affiche le message du serveur en cas de refus. */
  const agir = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await recharger();
      return true;
    } catch (e) {
      setErreur((e as Error).message);
      return false;
    }
  };

  return { donnees, erreur, agir };
}
