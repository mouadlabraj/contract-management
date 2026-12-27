// Fichiers anglais disponibles dans documents/en/ (même nom que le français).
const englishFiles = ['pfa-report.pdf','requirements-specification.pdf','dossier-complet-gestion-contrats.pdf','MCD-gestion-contrats.pdf','MLD-gestion-contrats.pdf','mpd-gestion-contrats.sql','MCT-gestion-contrats.pdf','MCTA-gestion-contrats.pdf','MOT-gestion-contrats.pdf','CVO-gestion-contrats.pdf'];
const $ = (id) => document.getElementById(id);
const viewer = $('viewer'), pdf = $('pdf-frame'), text = $('text-frame');

const languageButton = $('language-toggle');
document.querySelectorAll('[data-view]').forEach((element) => {
  element.dataset.viewFr = element.dataset.view;
  if (element.dataset.title) element.dataset.titleFr = element.dataset.title;
});
document.querySelectorAll('[data-href-en]').forEach((element) => {
  element.dataset.hrefFr = element.getAttribute('href');
});
const buttonLabels = {
  fr: { 'View': 'Consulter', 'View PDF': 'Consulter PDF', 'View SQL': 'Consulter SQL', 'Download': 'Télécharger', 'Full screen': 'Plein écran', 'Close': 'Fermer' },
  en: { 'Consulter': 'View', 'Consulter PDF': 'View PDF', 'Consulter SQL': 'View SQL', 'Télécharger': 'Download', 'Plein écran': 'Full screen', 'Fermer': 'Close' },
};

function setLanguage(language) {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-fr][data-en]').forEach((element) => {
    element.innerHTML = language === 'en' ? element.dataset.en : element.dataset.fr;
  });
  document.querySelectorAll('[data-view-fr]').forEach((element) => {
    element.dataset.view = language === 'en'
      ? (element.dataset.viewEn || element.dataset.viewFr)
      : element.dataset.viewFr;
    if (element.dataset.titleFr) {
      element.dataset.title = language === 'en'
        ? (element.dataset.titleEn || element.dataset.titleFr)
        : element.dataset.titleFr;
    }
  });
  document.querySelectorAll('[data-href-en]').forEach((element) => {
    element.setAttribute('href', language === 'en' ? element.dataset.hrefEn : element.dataset.hrefFr);
  });
  document.querySelectorAll('.card-actions .button').forEach((element) => {
    const value = element.textContent.trim();
    if (buttonLabels[language][value]) element.textContent = buttonLabels[language][value];
  });
  $('viewer-open').textContent = language === 'en' ? 'Full screen' : 'Plein écran';
  $('viewer-close').textContent = language === 'en' ? 'Close' : 'Fermer';
  document.title = language === 'en'
    ? 'Design dossier — Contract management'
    : 'Conception — Gestion des contrats';
  languageButton.textContent = language === 'fr' ? 'EN' : 'FR';
  document.querySelectorAll('.doc-card[data-file]').forEach((card) => {
    const file = card.dataset.file;
    const missing = language === 'en' && !englishFiles.includes(file);
    const view = card.querySelector('[data-view]');
    const link = card.querySelector('a.button');
    if (language === 'en') {
      view.dataset.view = `documents/en/${file}`;
      view.dataset.type = file.endsWith('.sql') || file.endsWith('.loo') ? 'text' : 'pdf';
    } else {
      view.dataset.type = view.dataset.view.endsWith('.sql') ? 'text' : 'pdf';
    }
    link.setAttribute('href', language === 'en' ? `documents/en/${file}` : `documents/${file}`);
    view.hidden = missing;
    link.hidden = missing;
    let note = card.querySelector('.soon');
    if (!note) {
      note = document.createElement('span');
      note.className = 'tag soon';
      note.textContent = 'English version not available yet';
      card.querySelector('.card-actions').append(note);
    }
    note.hidden = !missing;
  });
  viewer.hidden = true;
  pdf.removeAttribute('src');
  localStorage.setItem('conception-language', language);
}

languageButton.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'fr' ? 'en' : 'fr');
});
setLanguage(localStorage.getItem('conception-language') === 'en' ? 'en' : 'fr');

document.querySelectorAll('[data-view]').forEach((button) => {
  button.addEventListener('click', async () => {
    const { view, type, title } = button.dataset;
    $('viewer-title').textContent = title;
    $('viewer-open').href = view;
    viewer.hidden = false;
    pdf.hidden = type !== 'pdf';
    text.hidden = type === 'pdf';
    if (type === 'pdf') {
      pdf.src = view;
    } else {
      text.textContent = 'Chargement…';
      try {
        const response = await fetch(view);
        if (!response.ok) throw new Error(response.status);
        text.textContent = await response.text();
      } catch {
        text.textContent = 'Impossible de charger le document.';
      }
    }
    viewer.scrollIntoView({ behavior: 'smooth' });
  });
});

$('viewer-close').addEventListener('click', () => {
  viewer.hidden = true;
  pdf.removeAttribute('src');
});
