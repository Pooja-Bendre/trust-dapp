import { useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../utils/constants';

const useDarkMode = () => {
  const [isDark, setIsDark] = useState(() => {
    // Check localStorage on mount
    const saved = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
    if (saved !== null) {
      return saved === 'true';
    }
    // Check system preference
    if (window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDark((prev) => !prev);
  };

  // Set dark mode explicitly
  const setDarkMode = (value) => {
    setIsDark(value);
  };

  // Apply dark mode class to HTML element
  useEffect(() => {
    const html = document.documentElement;

    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }

    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, isDark.toString());
  }, [isDark]);

  // Listen to system preference changes
  useEffect(() => {
    if (!window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e) => {
      // Only apply if user hasn't manually set preference
      const saved = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
      if (saved === null) {
        setIsDark(e.matches);
      }
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    // Older browsers
    else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  return {
    isDark,
    toggleDarkMode,
    setDarkMode,
  };
};

export { useDarkMode };
