import React from "react";
import { Link } from "react-router-dom";
import { Sun, Moon } from "lucide-react"; // or Heroicons/Phosphor

export default function Navbar({ isDark, toggleTheme }: { isDark: boolean, toggleTheme: () => void }) {
  return (
    <nav className="fixed top-4 left-1/2 z-50 -translate-x-1/2 bg-white/70 dark:bg-[#232634]/80 backdrop-blur-xl rounded-2xl shadow-xl px-6 py-3 flex gap-4 items-center font-rounded transition-all">
      {/* Modern, floating, rounded nav */}
      <Link to="/" className="font-bold text-lg hover:text-accent transition">Home</Link>
      <Link to="/heartwork" className="hover:text-accent transition">Heartwork</Link>
      <Link to="/story" className="hover:text-accent transition">Stories</Link>
      <Link to="/challenges" className="hover:text-accent transition">Playground</Link>
      <button
        className="ml-4 p-2 rounded-full bg-base-200 hover:bg-accent/20 transition"
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </nav>
  );
}
