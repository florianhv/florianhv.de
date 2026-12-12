'use strict';

(() => {
    const root = document.documentElement;
    const darkMode = matchMedia('(prefers-color-scheme: dark)');
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function read(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function remember(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // Preferences still apply to this page when storage is disabled.
        }
    }

    function transition(change) {
        if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
            document.startViewTransition(change);
        } else {
            change();
        }
    }

    function applyTheme(theme) {
        root.dataset.theme = theme;
        themeColor.content = theme === 'dark' ? '#101825' : '#fcf8ed';
        document.querySelector('.theme')?.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    const savedTheme = read('theme');
    const followSystem = () => applyTheme(darkMode.matches ? 'dark' : 'light');

    if (savedTheme === 'light' || savedTheme === 'dark') {
        applyTheme(savedTheme);
    } else {
        followSystem();
        darkMode.addEventListener('change', followSystem);
    }

    function setupLanguage(button, themeButton) {
        const original = root.lang;
        const alternate = original === 'de' ? 'en' : 'de';
        const translations = document.querySelectorAll(`[data-${alternate}]`);

        for (const element of translations) {
            element.dataset[original] = element.content ?? element.textContent;
        }

        function applyLanguage(language) {
            root.lang = language;
            for (const element of translations) {
                const property = element instanceof HTMLMetaElement ? 'content' : 'textContent';
                element[property] = element.dataset[language];
            }
            const action = language === 'de' ? 'Auf Englisch wechseln' : 'Switch to German';
            button.setAttribute('aria-label', `DE / EN – ${action}`);
            themeButton.setAttribute('aria-label', language === 'de' ? 'Dunkelmodus' : 'Dark mode');
        }

        const saved = read('lang');
        const preferred = navigator.language.startsWith('de') ? 'de' : 'en';
        applyLanguage(saved === 'de' || saved === 'en' ? saved : preferred);
        button.hidden = false;
        button.addEventListener('click', () => {
            const next = root.lang === 'de' ? 'en' : 'de';
            transition(() => applyLanguage(next));
            remember('lang', next);
        });
    }

    function setupClock(clock) {
        const format = new Intl.DateTimeFormat('de-DE', {
            timeZone: 'Europe/Berlin',
            hour: '2-digit',
            minute: '2-digit'
        });
        const hourHand = document.getElementById('hour');
        const minuteHand = document.getElementById('minute');
        let timer;

        function update() {
            clearTimeout(timer);
            if (document.hidden) return;
            const parts = format.formatToParts();
            const hour = Number(parts.find(part => part.type === 'hour').value);
            const minute = Number(parts.find(part => part.type === 'minute').value);
            clock.textContent = parts.map(part => part.value).join('');
            hourHand.setAttribute('transform', `rotate(${hour * 30 + minute / 2})`);
            minuteHand.setAttribute('transform', `rotate(${minute * 6})`);
            timer = setTimeout(update, 60000 - Date.now() % 60000);
        }

        clock.hidden = false;
        update();
        document.addEventListener('visibilitychange', update);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const theme = document.querySelector('.theme');
        const language = document.querySelector('.language');
        const clock = document.querySelector('.clock');

        theme.hidden = false;
        theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
        theme.addEventListener('click', () => {
            darkMode.removeEventListener('change', followSystem);
            const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
            transition(() => applyTheme(next));
            remember('theme', next);
        });

        if (language) setupLanguage(language, theme);
        if (clock) setupClock(clock);
    });
})();
