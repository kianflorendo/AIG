"use client";

import React from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";

interface GoDeeperProps {
  targetId?: string;
  size?: "sm" | "md";
}

export function GoDeeper({ targetId = "datacamp-tracks", size = "md" }: GoDeeperProps) {
  const handleClick = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isSmall = size === "sm";

  return (
    <button
      onClick={handleClick}
      className={`go-deeper-btn group flex-shrink-0 flex flex-col items-center gap-0 ${
        isSmall ? "p-0.5 rounded-xl scale-75 md:scale-90" : "p-1 rounded-2xl"
      } border border-[#03EF62]/40 bg-[#03EF62]/5 hover:bg-[#03EF62]/10 hover:border-[#03EF62]/60 transition-all duration-300 cursor-pointer shadow-md`}
      aria-label="Go deeper — explore DataCamp learning tracks"
      title="Explore DataCamp courses for this topic"
    >
      <Image
        src="/datacamp.png"
        alt="DataCamp"
        width={isSmall ? 64 : 96}
        height={isSmall ? 64 : 96}
        className="object-contain flex-shrink-0 group-hover:scale-105 transition-transform duration-200 rounded-xl"
      />
      <div className={`flex items-center justify-center gap-1 w-full pb-0 ${isSmall ? "-mt-0.5 mb-0.5" : "-mt-0.5"}`}>
        <span className={`${isSmall ? "text-[8px]" : "text-[10px]"} font-black text-[#03EF62] uppercase tracking-tighter`}>
          Go Deeper
        </span>
        <ChevronDown className={`${isSmall ? "w-2 h-2" : "w-3 h-3"} text-[#03EF62] group-hover:translate-y-0.5 transition-transform duration-200 flex-shrink-0`} />
      </div>
    </button>
  );
}
