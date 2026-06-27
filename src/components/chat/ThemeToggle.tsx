"use client";

import { useTheme } from "next-themes";
import { useUIStore } from "@/store/uiStore";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function ThemeToggle() {
  const { theme: nextTheme, setTheme: setNextTheme } = useTheme();
  const { setTheme } = useUIStore();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const toggleTheme = () => {
    const newTheme = nextTheme === "dark" ? "light" : "dark";
    setNextTheme(newTheme);
    setTheme(newTheme);
  };

  if (!mounted) return <div className="w-10 h-10" />; // Placeholder

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      aria-label="Toggle Theme"
    >
      {nextTheme === "dark" ? <Sun size={24} /> : <Moon size={24} />}
    </motion.button>
  );
}
