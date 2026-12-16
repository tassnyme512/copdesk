import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar.json';
import fr from './fr.json';

/** L'arabe se lit de droite à gauche : toute la page doit suivre. */
function appliquerLangue(langue: string) {
  document.documentElement.lang = langue;
  document.documentElement.dir = i18n.dir(langue);
}

i18n.on('languageChanged', appliquerLangue);

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, ar: { translation: ar } },
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

export default i18n;
