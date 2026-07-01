import { usePage } from '@inertiajs/react';
import { Bell, Menu } from 'lucide-react';

export default function Topbar({ title, subtitle, onMenuClick }) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <header className="flex items-center justify-between border-b border-gray-200 bg-gray-100/90 px-4 py-4 backdrop-blur dark:border-gray-800 dark:bg-gray-900/80 sm:px-6">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
                    aria-label="Open menu"
                >
                    <Menu className="h-5 w-5" />
                </button>
                <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-sm text-gray-400">{subtitle}</p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button
                    className="relative rounded-full p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Notifikasi"
                >
                    <Bell className="h-5 w-5" />
                </button>
                <div className="hidden items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5 dark:bg-gray-800 sm:flex">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-semibold text-white">
                        {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {user.name}
                    </span>
                </div>
            </div>
        </header>
    );
}
