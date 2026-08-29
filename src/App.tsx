import React, { useState, useEffect } from 'react';
import { PricingCalculatorStandalone } from './components/PricingCalculatorStandalone';

export const App: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('ctr3d_theme');
    if (saved) return saved === 'dark';
    return true; // Default dark
  });

  // Sync dark class on document element & save preference
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('ctr3d_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('ctr3d_theme', 'light');
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark(prev => !prev);
  };

  return (
    <PricingCalculatorStandalone 
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
    />
  );
};

export default App;
