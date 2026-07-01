import { Head, Link } from '@inertiajs/react';

const stats = [
    { value: '100%', label: 'Berbasis Web' },
    { value: 'Offline', label: 'Tetap Bisa Input' },
    { value: 'Real-time', label: 'Sinkronisasi Data' },
    { value: 'Aman', label: 'Data Sewaktu-waktu' },
];

export default function Welcome({ canLogin, canRegister }) {
    return (
        <>
            <Head title="PalmSys Finance" />

            <div className="relative min-h-screen overflow-hidden bg-gray-950 text-white">
                <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

                <nav className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
                    <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-sm font-bold">
                            P
                        </span>
                        <span className="text-lg font-bold">
                            PalmSys Finance
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        {canLogin && (
                            <Link
                                href={route('login')}
                                className="text-sm font-medium text-gray-300 hover:text-white"
                            >
                                Masuk
                            </Link>
                        )}
                        {canRegister && (
                            <Link
                                href={route('register')}
                                className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-blue-500 hover:to-blue-400"
                            >
                                Mulai Gratis
                            </Link>
                        )}
                    </div>
                </nav>

                <main className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 pt-20 text-center sm:pt-28">
                    <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-xs font-medium text-blue-300">
                        Platform Keuangan Kebun Sawit
                    </span>

                    <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">
                        Kelola Keuangan Kebun
                        <br />
                        <span className="bg-gradient-to-r from-blue-400 to-blue-300 bg-clip-text text-transparent">
                            Lebih Cerdas
                        </span>
                    </h1>

                    <p className="mt-6 max-w-2xl text-base text-gray-400 sm:text-lg">
                        Catat pemasukan, pengeluaran, dan kelola dana kebun
                        sawit Anda dalam satu platform mudah dipantau, kapan
                        saja dan di mana saja.
                    </p>

                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                        <Link
                            href={canRegister ? route('register') : '#'}
                            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 hover:from-blue-500 hover:to-blue-400 sm:w-auto"
                        >
                            Mulai Sekarang — Gratis
                        </Link>
                        <Link
                            href={canLogin ? route('login') : '#'}
                            className="w-full rounded-xl border border-gray-700 px-6 py-3 text-sm font-semibold text-gray-200 hover:bg-gray-900 sm:w-auto"
                        >
                            Masuk ke Akun
                        </Link>
                    </div>

                    <div className="mt-20 grid w-full grid-cols-2 gap-8 border-t border-gray-800 pt-10 sm:grid-cols-4">
                        {stats.map((stat) => (
                            <div key={stat.label}>
                                <p className="text-2xl font-bold text-white sm:text-3xl">
                                    {stat.value}
                                </p>
                                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
