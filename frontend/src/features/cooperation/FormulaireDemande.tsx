import { useId, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Bouton } from '@/shared/ui';
import type { Choix, NouvelleDemande } from '@/services/cooperationService';
import './cooperation.css';

interface FormulaireDemandeProps {
  /** Les autres commissariats (pas le sien). */
  commissariats: Choix[];
  /** Les affaires de son commissariat. */
  affaires: Choix[];
  /** Rejeté si le serveur refuse : le formulaire reste ouvert et affiche l'erreur. */
  onEnvoyer: (demande: NouvelleDemande) => Promise<void>;
  onAnnuler: () => void;
}

type ChampFormulaire = 'commissariat' | 'affaire' | 'motif';
type Valeurs = Record<ChampFormulaire, string>;

/** Tâche 5.8 : commissariat à contacter, affaire et motif. Les trois sont obligatoires. */
export function FormulaireDemande({ commissariats, affaires, onEnvoyer, onAnnuler }: FormulaireDemandeProps) {
  const { t } = useTranslation();
  const id = useId();
  const [valeurs, setValeurs] = useState<Valeurs>({ commissariat: '', affaire: '', motif: '' });
  const [erreurs, setErreurs] = useState<Partial<Valeurs>>({});
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreurServeur, setErreurServeur] = useState(false);

  const changer = (champ: ChampFormulaire, valeur: string) => {
    setValeurs((v) => ({ ...v, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [champ]: undefined }));
  };

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    const nouvellesErreurs: Partial<Valeurs> = {};
    for (const champ of ['commissariat', 'affaire', 'motif'] as const) {
      if (!valeurs[champ].trim()) nouvellesErreurs[champ] = t('cooperation.nouvelle.obligatoire');
    }
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) return;

    setEnvoiEnCours(true);
    setErreurServeur(false);
    try {
      await onEnvoyer({
        commissariatDestinataireId: Number(valeurs.commissariat),
        affaireId: Number(valeurs.affaire),
        motif: valeurs.motif.trim(),
      });
    } catch {
      setErreurServeur(true);
    } finally {
      setEnvoiEnCours(false);
    }
  };

  /** Mêmes classes que le composant Champ, pour une liste ou une zone de texte. */
  const attributs = (champ: ChampFormulaire) => ({
    id: `${id}-${champ}`,
    className: 'champ__saisie',
    value: valeurs[champ],
    'aria-invalid': erreurs[champ] ? true : undefined,
    'aria-describedby': erreurs[champ] ? `${id}-${champ}-erreur` : undefined,
  });

  const blocChamp = (champ: ChampFormulaire, saisie: ReactNode) => (
    <div className={`champ${erreurs[champ] ? ' champ--erreur' : ''}`}>
      <label className="champ__titre" htmlFor={`${id}-${champ}`}>
        {t(`cooperation.nouvelle.${champ}`)}
      </label>
      {saisie}
      <span id={`${id}-${champ}-erreur`} className="champ__erreur" role={erreurs[champ] ? 'alert' : undefined}>
        {erreurs[champ]}
      </span>
    </div>
  );

  const options = (choix: Choix[]) => [
    <option key="" value="">
      {t('cooperation.nouvelle.choisir')}
    </option>,
    ...choix.map((c) => (
      <option key={c.id} value={c.id}>
        {c.libelle}
      </option>
    )),
  ];

  return (
    <form className="cooperation__formulaire" onSubmit={envoyer} noValidate>
      <h2>{t('cooperation.nouvelle.titre')}</h2>

      {blocChamp(
        'commissariat',
        <select {...attributs('commissariat')} onChange={(e) => changer('commissariat', e.target.value)}>
          {options(commissariats)}
        </select>,
      )}

      {blocChamp(
        'affaire',
        <select {...attributs('affaire')} onChange={(e) => changer('affaire', e.target.value)}>
          {options(affaires)}
        </select>,
      )}

      {blocChamp(
        'motif',
        <textarea {...attributs('motif')} maxLength={1000} onChange={(e) => changer('motif', e.target.value)} />,
      )}

      {erreurServeur && (
        <p className="champ__erreur" role="alert">
          {t('cooperation.erreurAction')}
        </p>
      )}

      <div className="cooperation__boutons">
        <Bouton variante="secondaire" onClick={onAnnuler}>
          {t('commun.annuler')}
        </Bouton>
        <Bouton type="submit" disabled={envoiEnCours}>
          {t('cooperation.nouvelle.envoyer')}
        </Bouton>
      </div>
    </form>
  );
}
