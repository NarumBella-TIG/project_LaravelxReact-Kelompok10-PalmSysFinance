import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            manifest: false,
            injectRegister: 'auto',
            scope: '/',
            devOptions: {
                enabled: true,
                type: 'module',
            },
            workbox: {
                navigateFallback: null,
                globPatterns: ['**/*.{js,css}'],
                runtimeCaching: [
                    {
                        urlPattern: ({ url, request }) =>
                            request.method === 'GET' &&
                            ['/dashboard', '/transaction', '/pocket', '/price'].some(
                                (path) => url.pathname.startsWith(path),
                            ),
                        handler: 'NetworkFirst',
                        options: {
                            cacheName: 'page-cache',
                            networkTimeoutSeconds: 5,
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                ],
            },
        }),
    ],
});
