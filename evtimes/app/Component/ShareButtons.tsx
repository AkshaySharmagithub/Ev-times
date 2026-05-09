"use client";

export default function ShareButtons() {
  const handleCopy = () => {
    navigator.clipboard?.writeText(window.location.href);
  };

  const handleTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}`,
      "_blank"
    );
  };

  const handleFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      "_blank"
    );
  };

  return (
    <div className="ml-auto flex items-center gap-2">
      <button
        onClick={handleTwitter}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dde6d8] bg-white text-[#666] transition hover:bg-[#f2f9ec] hover:text-[#5a9e2f]"
        title="Share on Twitter"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.73-8.835L1.254 2.25H8.08l4.259 5.629zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </button>

      <button
        onClick={handleFacebook}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dde6d8] bg-white text-[#666] transition hover:bg-[#f2f9ec] hover:text-[#5a9e2f]"
        title="Share on Facebook"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      </button>

      <button
        onClick={handleCopy}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dde6d8] bg-white text-[#666] transition hover:bg-[#f2f9ec] hover:text-[#5a9e2f]"
        title="Copy link"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </button>
    </div>
  );
}
