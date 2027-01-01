import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router';
import { creerPersonne, lirePersonne, modifierPersonne } from '@/services/personnesService';
import type { Personne, SaisiePersonne } from '@/services/personnesService';
import { Bouton, Ecran } from '@/shared/ui';
import { useChargement } from '@/shared/useChargement';

const VIDE: SaisiePersonne = {
  type: 'PHYSIQUE', nom: '', prenom: '', cin: '', dateNaissance: null, nationalite: '',
  telephone: '', email: '', adresse: '', observations: '', actif: true,
};

const CHAMPS = [
  ['nom', 'text'], ['prenom', 'text'], ['cin', 'text'], ['dateNaissance', 'date'], ['nationalite', 'text'],
  ['telephone', 'tel'], ['email', 'email'], ['adresse', 'text'], ['observations', 'text'],
] as const;

/** Sert à créer (/personnes/nouveau) et à modifier (/personnes/:id/modifier). */
export function PageFormulairePersonne() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { donnees, erreur } = useChargement(
    () => (id ? lirePersonne(Number(id)) : Promise.resolve(null)),
    id,
  );
  if (id && !donnees) return <Ecran titre={t('app.modifier')} erreur={erreur}>{null}</Ecran>;
  return <Formulaire key={id ?? 'nouveau'} personne={donnees} />;
}

function versSaisie(p: Personne | null): SaisiePersonne {
  if (!p) return VIDE;
  return Object.fromEntries(
    Object.keys(VIDE).map((c) => [c, p[c as keyof SaisiePersonne] ?? (c === 'dateNaissance' ? null : '')]),
  ) as unknown as SaisiePersonne;
}

function Formulaire({ personne }: { personne: Personne | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  /** L'adresse d'une affaire, si on crée la personne pour la lier à cette affaire. */
  const retour: string | undefined = useLocation().state?.retour;
  const [saisie, setSaisie] = useState(() => versSaisie(personne));
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const morale = saisie.type === 'MORALE';
  /** Le grade ne permet pas de voir ni de changer ces champs : le serveur garde les valeurs de la base. */
  const verrouille = (c: string) => Boolean(personne?.masquee) && ['cin', 'dateNaissance', 'telephone', 'adresse'].includes(c);

  const enregistrer = async (e: FormEvent) => {
    e.preventDefault();
    setEnvoi(true);
    try {
      // Une personne morale n'a pas de prénom : la table l'exige, on reprend le nom.
      const donnees = { ...saisie, prenom: morale ? saisie.nom : saisie.prenom };
      const p = personne ? await modifierPersonne(personne.id, donnees) : await creerPersonne(donnees);
      if (retour) navigate(retour, { replace: true, state: { personneId: p.id } });
      else navigate(`/personnes/${p.id}`);
    } catch (refus) {
      setErreur((refus as Error).message);
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={t(personne ? 'app.modifier' : 'app.nouvellePersonne')} erreur={erreur}>
      <form className="carte" onSubmit={enregistrer}>
        {personne?.masquee && <p className="sous-titre aide">{t('app.donneesMasquees')}</p>}
        <div className="grille">
          <label className="saisie">
            {t('app.type')}
            <select value={saisie.type} onChange={(e) => setSaisie({ ...saisie, type: e.target.value as SaisiePersonne['type'] })}>
              <option value="PHYSIQUE">{t('app.physique')}</option>
              <option value="MORALE">{t('app.morale')}</option>
            </select>
          </label>
          {CHAMPS.filter(([c]) => !(morale && (c === 'prenom' || c === 'dateNaissance'))).map(([c, type]) => (
            <label key={c} className="saisie">
              {t(`app.${c}`)}
              <input
                type={verrouille(c) ? 'text' : type}
                required={c === 'nom' || c === 'prenom'}
                disabled={verrouille(c)}
                value={verrouille(c) ? '••••' : (saisie[c] ?? '')}
                onChange={(e) => setSaisie({ ...saisie, [c]: e.target.value || (c === 'dateNaissance' ? null : '') })}
              />
            </label>
          ))}
          {personne && (
            <label className="saisie">
              {t('app.statutPersonne')}
              <select value={saisie.actif ? 'actif' : 'archivee'} onChange={(e) => setSaisie({ ...saisie, actif: e.target.value === 'actif' })}>
                <option value="actif">{t('app.personneActive')}</option>
                <option value="archivee">{t('app.personneArchivee')}</option>
              </select>
            </label>
          )}
        </div>
        <div className="rangee">
          <Bouton type="submit" disabled={envoi}>{t('app.enregistrer')}</Bouton>
          <Bouton variante="secondaire" onClick={() => navigate(-1)}>{t('commun.annuler')}</Bouton>
        </div>
      </form>
    </Ecran>
  );
}
