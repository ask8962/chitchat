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
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.96 }}
      onClick={toggleTheme}
      className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
      aria-label="Toggle Theme"
    >
      {nextTheme === "dark" ? <Sun size={21} /> : <Moon size={21} />}
    </motion.button>
  );
}
