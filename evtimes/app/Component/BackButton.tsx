"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  className?: string;
  iconOnly?: boolean;
};

function BackButton({ className = "", iconOnly = false }: BackButtonProps) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#c8d9b8] bg-white text-sm font-semibold text-[#27500a] shadow-sm transition hover:bg-[#f5f7f2] ${className}`}
      aria-label="Go back"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {!iconOnly && <span>Back</span>}
    </button>
  );
}

export default BackButton;
