import Icon from './icons';
import { LANGS, useI18n } from './i18n';
import { useTheme } from './theme';

export default function Controls() {
    const { lang, setLang, t } = useI18n();
    const { theme, toggle } = useTheme();
    const dark = theme === 'dark';
    const label = dark ? t('themeToLight') : t('themeToDark');

    function changeLang(code) {
        if (code === lang) return;
        const b = document.body;
        b.classList.remove('lang-swap');
        void b.offsetWidth;
        b.classList.add('lang-swap');
        setTimeout(() => b.classList.remove('lang-swap'), 450);
        setLang(code);
    }

    return (
        <>
            <div className="seg" role="group" aria-label={t('language')}>
                {LANGS.map((l) => (
                    <button
                        key={l.code}
                        type="button"
                        lang={l.code}
                        data-tip={l.name}
                        aria-pressed={lang === l.code}
                        className={lang === l.code ? 'on' : ''}
                        onClick={() => changeLang(l.code)}
                    >
                        {l.label}
                    </button>
                ))}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={dark}
                className="theme-switch"
                onClick={toggle}
                data-tip={label}
                aria-label={label}
            >
                <Icon name="sun" size={14} className="ts-icon ts-sun" />
                <Icon name="moon" size={14} className="ts-icon ts-moon" />
                <span className="ts-knob" />
            </button>
        </>
    );
}
