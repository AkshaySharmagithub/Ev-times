"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight) {
        setProgress((window.scrollY / scrollHeight) * 100);
      }
    };

    window.addEventListener("scroll", updateProgress);
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  return (
    <div className="fixed top-0 left-0 z-[60] h-1 w-full bg-white/5">
      <div 
        className="h-full bg-gradient-to-r from-[#7cff85] to-cyan-400 transition-all duration-150 ease-out shadow-[0_0_15px_rgba(124,255,133,0.5)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
