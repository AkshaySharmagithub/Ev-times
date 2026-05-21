"use client";

import { Share2, Link as LinkIcon, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function SocialShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(url);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(url.startsWith("http") ? url : `${window.location.origin}${url}`);
    }
  }, [url]);

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(title + " " + shareUrl)}`,
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-10 flex items-center gap-3 border-y border-[#f0f0ea] py-8">
      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#888880]">
        <Share2 className="h-4 w-4" /> Share Article
      </span>

      <div className="ml-auto flex gap-2">
        <a
          href={shareLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:scale-110"
          title="Share on WhatsApp"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <a
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111] text-white transition hover:scale-110"
          title="Share on X"
        >
          <XIcon className="h-4 w-4" />
        </a>
        <a
          href={shareLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0077b5] text-white transition hover:scale-110"
          title="Share on LinkedIn"
        >
          <LinkedInIcon className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={copyToClipboard}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110 ${
            copied ? "bg-[#5a9e2f] text-white" : "bg-[#f0f4eb] text-[#5a9e2f]"
          }`}
          title="Copy Link"
        >
          <LinkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
