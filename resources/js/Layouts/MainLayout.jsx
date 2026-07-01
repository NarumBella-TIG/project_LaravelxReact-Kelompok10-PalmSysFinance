import Sidebar from '@/Components/Sidebar';
import Topbar from '@/Components/Topbar';
import { useState } from 'react';

export default function MainLayout({ title, subtitle, children }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
            <Sidebar
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />

            <div className="lg:pl-64">
                <Topbar
                    title={title}
                    subtitle={subtitle}
                    onMenuClick={() => setMobileOpen(true)}
                />

                <main className="p-4 sm:p-6">{children}</main>
            </div>
        </div>
    );
}
