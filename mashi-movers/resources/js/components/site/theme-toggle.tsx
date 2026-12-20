import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        setDark(document.documentElement.classList.contains('dark'));
    }, []);

    const toggle = () => {
        const next = !dark;
        const value = next ? 'dark' : 'light';
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        document.documentElement.style.colorScheme = value;
        try {
            localStorage.setItem('appearance', value);
        } catch {
            /* storage unavailable */
        }
        document.cookie = `appearance=${value};path=/;max-age=31536000;SameSite=Lax`;
    };

    return (
        <button type="button" onClick={toggle} aria-label="Switch light or dark mode"
            className="grid size-11 place-items-center rounded-full border border-border text-foreground hover:bg-accent">
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
    );
}
