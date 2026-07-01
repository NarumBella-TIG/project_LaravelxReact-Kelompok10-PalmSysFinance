export default function StatCard({
    icon: Icon,
    label,
    value,
    subtext,
    accent = 'bg-indigo-500',
}) {
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        {value}
                    </p>
                    {subtext && (
                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                            {subtext}
                        </p>
                    )}
                </div>
                {Icon && (
                    <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${accent}`}
                    >
                        <Icon className="h-5 w-5" />
                    </span>
                )}
            </div>
        </div>
    );
}
