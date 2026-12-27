import React from 'react';
import { createRoot } from 'react-dom/client';

const rootElement = document.getElementById('app');

if (rootElement) {
    const errors = JSON.parse(rootElement.dataset.errors || '[]');
    const oldEmail = rootElement.dataset.oldEmail || '';
    const csrfToken =
        document.querySelector('meta[name="csrf-token"]')?.content || '';

    function LoginPage() {
        return (
            <main className="login-page">
                <h1>Connexion</h1>

                {errors.length > 0 && (
                    <div className="login-errors">
                        {errors.map((error, index) => (
                            <p key={index}>{error}</p>
                        ))}
                    </div>
                )}

                <form action="/login" method="POST" className="login-form">
                    <input type="hidden" name="_token" value={csrfToken} />

                    <label htmlFor="email">Adresse e-mail</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        defaultValue={oldEmail}
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="password">Mot de passe</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                    />

                    <button type="submit">Se connecter</button>
                </form>
            </main>
        );
    }

    createRoot(rootElement).render(<LoginPage />);
}