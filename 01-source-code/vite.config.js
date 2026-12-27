import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.jsx',
                'resources/js/login.jsx',
                'resources/js/contrats.jsx',
                'resources/js/contrat-create.jsx',
                'resources/js/contrat-edit.jsx',
                'resources/js/approbations.jsx',
                'resources/js/admin.jsx',
                'resources/js/taches.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
});