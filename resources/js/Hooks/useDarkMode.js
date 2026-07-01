import { useEffect, useState } from 'react';

export default function useDarkMode() {
    const [isDark, setIsDark] = useState(
        () =>
            typeof window !== 'undefined' &&
            document.documentElement.classList.contains('dark'),
    );

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    return [isDark, () => setIsDark((previous) => !previous)];
}
