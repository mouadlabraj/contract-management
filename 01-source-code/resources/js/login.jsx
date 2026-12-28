import mount, { csrfToken } from './shared/mount';
import { useI18n } from './shared/i18n';
import Controls from './shared/Controls';
import { Alerts, Field } from './shared/ui';

const root = document.getElementById('app');

function LoginPage() {
    const { t } = useI18n();
    const errors = JSON.parse(root.dataset.errors || '[]');
    const oldEmail = root.dataset.oldEmail || '';

    return (
        <div className="login">
            <aside className="login-art">
                <span className="brand-mark">{t('brand').charAt(0)}</span>
                <h2>{t('brand')}</h2>
                <p>{t('login.tagline')}</p>
            </aside>

            <main className="login-panel">
                <div className="login-tools"><Controls /></div>

                <form method="POST" action="/login" className="login-card">
                    <input type="hidden" name="_token" value={csrfToken()} />
                    <h1>{t('login.title')}</h1>
                    <p className="muted">{t('login.sub')}</p>
                    <Alerts errors={errors} />

                    <Field id="email" label={t('login.email')}>
                        <input id="email" name="email" type="email" defaultValue={oldEmail} autoComplete="username" required />
                    </Field>
                    <Field id="password" label={t('login.password')}>
                        <input id="password" name="password" type="password" autoComplete="current-password" required />
                    </Field>
                    <button type="submit" className="btn btn-primary btn-block">{t('login.submit')}</button>
                    <div className="social-signin" aria-label={t('login.providersUnavailable')}>
                        <button type="button" disabled>Google</button>
                        <button type="button" disabled>Facebook</button>
                        <button type="button" disabled>Microsoft</button>
                    </div>
                    <p className="muted provider-note">{t('login.providersUnavailable')}</p>
                    <a className="btn btn-block" href="https://mouadlabraj.github.io/contract-management/02-design-website/" target="_blank" rel="noopener noreferrer">Documentation</a>
                </form>
            </main>
        </div>
    );
}

if (root) mount('app', LoginPage);
