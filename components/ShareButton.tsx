"use client";

import { useState } from "react";
import { UserInput, encodeToURL } from "@/lib/calculations";

interface ShareButtonProps {
  input: UserInput;
}

export default function ShareButton({ input }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    // シェア用URLを生成（アプリのトップページURLにパラメータを付与）
    const params = encodeToURL(input);
    const url = `${window.location.origin}${window.location.pathname}?${params}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボードAPIが使えない場合はフォールバック
      const textArea = document.createElement("textarea");
      textArea.value = url;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 py-2 px-4 rounded-lg font-medium text-sm transition ${
        copied
          ? "bg-green-100 text-green-700 border border-green-300"
          : "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
      }`}
    >
      {copied ? (
        <>
          <span>✅</span>
          コピーしました！
        </>
      ) : (
        <>
          <span>🔗</span>
          リンクをコピー
        </>
      )}
    </button>
  );
}
