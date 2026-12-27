import { createRoot } from 'react-dom/client';
import { I18nProvider } from './i18n';
import { ThemeProvider } from './theme';
import { initFx } from './fx';

export const csrfToken = () =>
    document.querySelector('meta[name="csrf-token"]')?.content || '';

export function currentUser() {
    return window.appUser || {
        id: Number(window.utilisateurId) || null,
        role: Number(window.roleId) || null,
        nom: '',
        prenom: '',
    };
}

export default function mount(rootId, Page, props = {}) {
    const el = document.getElementById(rootId);
    if (!el) return;
    initFx();
    createRoot(el).render(
        <ThemeProvider>
            <I18nProvider>
                <Page {...props} />
            </I18nProvider>
        </ThemeProvider>
    );
}
