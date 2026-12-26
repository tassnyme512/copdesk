import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { lireJournal } from '@/services/auditService';
import type { LigneAudit, PageAudit as Journal } from '@/services/auditService';
import { useAuth } from '@/shared/auth';
import { BarreNavigation } from '@/shared/ui';
import './audit.css';

type Periode = '1' | '7' | '30' | 'tout';

/** Les actions qui ont échoué : badge rouge au lieu de « Réussie ». */
const ECHECS = new Set(['CONNEXION_REFUSEE']);

/** Tâche 1.13 : le journal d'audit, d'après la maquette Figma « m1-audit-fr ». */
export function PageAudit() {
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const [journal, setJournal] = useState<Journal | null>(null);
  const [erreur, setErreur] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [action, setAction] = useState('');
  const [periode, setPeriode] = useState<Periode>('7');
  // L'heure d'ouverture de la page sert de référence pour le filtre « Période ».
  const [maintenant] = useState(() => Date.now());

  useEffect(() => {
    lireJournal()
      .then(setJournal)
      .catch(() => setErreur(true));
  }, []);

  const libelle = (code: string) => t(`audit.actions.${code}`, { defaultValue: code });

  const actions = useMemo(() => [...new Set((journal?.lignes ?? []).map((l) => l.action))].sort(), [journal]);

  const visibles = useMemo(() => {
    const limite = periode === 'tout' ? 0 : maintenant - Number(periode) * 24 * 3600 * 1000;
    const texte = recherche.trim().toLowerCase();
    return (journal?.lignes ?? []).filter(
      (l) =>
        (!action || l.action === action) &&
        new Date(l.dateAction).getTime() >= limite &&
        (!texte || `${l.auteur ?? ''} ${l.matricule ?? ''}`.toLowerCase().includes(texte)),
    );
  }, [journal, action, periode, recherche, maintenant]);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(i18n.resolvedLanguage === 'ar' ? 'ar-TN' : 'fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const resultat = (l: LigneAudit) => (ECHECS.has(l.action) ? 'echec' : 'reussie');

  /** EXPORTER : télécharge les lignes affichées dans un fichier CSV (il s'ouvre dans Excel). */
  function exporter() {
    const cellule = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const entete = ['date', 'utilisateur', 'action', 'details', 'resultat', 'ip'].map((c) => t(`audit.colonnesCsv.${c}`));
    const lignes = visibles.map((l) =>
      [
        formatDate(l.dateAction),
        l.auteur ?? t('audit.inconnu'),
        libelle(l.action),
        l.details ?? '',
        t(`audit.resultats.${resultat(l)}`),
        l.ip ?? '',
      ]
        .map(cellule)
        .join(';'),
    );
    const contenu = '\uFEFF' + [entete.map(cellule).join(';'), ...lignes].join('\r\n');
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([contenu], { type: 'text/csv;charset=utf-8' }));
    lien.download = `journal-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    lien.click();
    URL.revokeObjectURL(lien.href);
  }

  async function seDeconnecter() {
    await deconnecter();
    navigate('/connexion', { replace: true });
  }

  return (
    <div className="au-page">
      <span className="au-lumiere" aria-hidden="true" />
      <div className="au-conteneur">
        {utilisateur && (
          <BarreNavigation
            role={utilisateur.role}
            nom={`${utilisateur.prenom} ${utilisateur.nom}`}
            onDeconnexion={() => void seDeconnecter()}
          />
        )}

        <div className="au-entete">
          <div>
            <h1 className="au-titre">{t('audit.titre')}</h1>
            <p className="au-sous-titre">{t('audit.sousTitre')}</p>
          </div>
          <button type="button" className="au-bouton-or" onClick={exporter} disabled={visibles.length === 0}>
            {t('audit.exporter')}
          </button>
        </div>

        <div className="au-filtres">
          <input
            type="search"
            className="au-champ au-champ--recherche"
            placeholder={t('audit.rechercher')}
            aria-label={t('audit.rechercher')}
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <select
            className="au-champ"
            aria-label={t('audit.filtreAction')}
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="">{t('audit.toutesActions')}</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {t('audit.actionPrefixe')} {libelle(a)}
              </option>
            ))}
          </select>
          <select
            className="au-champ"
            aria-label={t('audit.filtrePeriode')}
            value={periode}
            onChange={(e) => setPeriode(e.target.value as Periode)}
          >
            {(['1', '7', '30', 'tout'] as const).map((p) => (
              <option key={p} value={p}>
                {t(`audit.periodes.${p}`)}
              </option>
            ))}
          </select>
        </div>

        <section className="au-panneau">
          <h2 className="au-panneau__titre">{t('audit.activite')}</h2>
          {erreur && (
            <p className="au-message" role="alert">
              {t('audit.erreur')}
            </p>
          )}
          {!erreur && !journal && (
            <p className="au-message" role="status">
              {t('audit.chargement')}
            </p>
          )}
          {journal && (
            <>
              <table className="au-table">
                <thead>
                  <tr>
                    <th scope="col">{t('audit.colonnes.date')}</th>
                    <th scope="col">{t('audit.colonnes.utilisateur')}</th>
                    <th scope="col">{t('audit.colonnes.action')}</th>
                    <th scope="col">{t('audit.colonnes.details')}</th>
                    <th scope="col">{t('audit.colonnes.resultat')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((l) => (
                    <tr key={l.id}>
                      <td className="au-date">{formatDate(l.dateAction)}</td>
                      <td>{l.auteur ?? <span className="au-discret">{t('audit.inconnu')}</span>}</td>
                      <td>{libelle(l.action)}</td>
                      <td className="au-details">{l.details ?? '—'}</td>
                      <td>
                        <span className={`au-badge au-badge--${resultat(l)}`}>{t(`audit.resultats.${resultat(l)}`)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibles.length === 0 && <p className="au-message">{t('audit.vide')}</p>}
              <p className="au-pied">{t('audit.affichage', { nombre: visibles.length, total: journal.total })}</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
