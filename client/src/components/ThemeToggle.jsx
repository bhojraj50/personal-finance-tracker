import { useState } from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  return (
    <button className="min-h-11 px-3 whitespace-nowrap" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={toggle}>{dark ? 'Light' : 'Dark'}</button>
  );
}
