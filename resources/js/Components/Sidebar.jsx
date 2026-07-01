import useDarkMode from '@/Hooks/useDarkMode';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    LogOut,
    Moon,
    Receipt,
    Sun,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';

export default function Sidebar({ mobileOpen, onClose }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [isDark, toggleDark] = useDarkMode();

    const items = user.role === 'admin'
        ? [{ name: 'Manajemen User', routeName: 'admin.index', icon: Users }]
        : [
            { name: 'Dashboard',       routeName: 'dashboard',         icon: LayoutDashboard },
            { name: 'Multi Pocket',    routeName: 'pocket.index',      icon: Wallet          },
            { name: 'Transaksi',       routeName: 'transaction.index', icon: Receipt         },
            { name: 'Harga Komoditas', routeName: 'price.index',       icon: TrendingUp      },
        ];

    return (
        <>
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white shadow-sm transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none lg:translate-x-0 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between px-5 py-6">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-sm font-bold text-white">
                            P
                        </span>
                        <div>
                            <p className="text-sm font-bold leading-tight text-gray-900 dark:text-white">
                                PalmSys
                            </p>
                            <p className="text-xs text-gray-400">Finance</p>
                        </div>
                    </div>

                    <button
                        onClick={toggleDark}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                        aria-label="Toggle dark mode"
                    >
                        {isDark ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                    </button>
                </div>

                {user.role === 'admin' && (
                    <div className="px-5">
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                            Mode Admin
                        </span>
                    </div>
                )}

                <p className="mt-6 px-5 text-xs font-semibold tracking-wider text-gray-400">
                    MENU UTAMA
                </p>

                <nav className="mt-2 flex-1 space-y-1 px-3">
                    {items.map((item) => {
                        const active = route().current(item.routeName);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.routeName}
                                href={route(item.routeName)}
                                onClick={onClose}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                {item.name}
                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-gray-100 p-4 dark:border-gray-800">
                    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-semibold text-white">
                            {user.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                {user.name}
                            </p>
                            <p className="truncate text-xs text-gray-400">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </Link>
                </div>
            </aside>
        </>
    );
}
