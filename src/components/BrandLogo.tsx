"use client";

import React from "react";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  customLogoUrl?: string;
  showSubline?: boolean;
  className?: string;
};

export default function BrandLogo({
  size = "md",
  customLogoUrl,
  showSubline = true,
  className = "",
}: BrandLogoProps) {
  if (customLogoUrl) {
    const h = size === "lg" ? "h-16" : size === "sm" ? "h-10" : "h-13";
    return (
      <img
        src={customLogoUrl}
        alt="Implant2Guide — CBCT • Planning • Surgical Guides • Implants"
        className={`${h} w-auto object-contain ${className}`}
      />
    );
  }

  const iconDims =
    size === "lg"
      ? "w-16 h-16 sm:w-20 sm:h-20"
      : size === "sm"
      ? "w-11 h-11"
      : "w-13 h-13 sm:w-14 sm:h-14";

  const wordText =
    size === "lg"
      ? "text-[26px] sm:text-[31px]"
      : size === "sm"
      ? "text-[18px]"
      : "text-[21px] sm:text-[24px]";

  const reticleSize = size === "lg" ? 26 : size === "sm" ? 16 : 20;

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      <div className={`${iconDims} shrink-0 bg-white rounded-xl flex items-center justify-center overflow-hidden`}>
        <img
          src="/images/logo-emblem.png"
          alt="Implant2Guide Emblem"
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>

      <div className="leading-none">
        <div className={`${wordText} font-extrabold tracking-[-0.025em] flex items-center`}>
          <span className="text-[#072852]">Implant</span>
          <span className="text-[#0677B6] mx-[1px]">2</span>
          <span className="text-[#072852]">Guide</span>
          <span className="inline-flex items-center ml-1" aria-hidden="true">
            <svg
              width={reticleSize}
              height={reticleSize}
              viewBox="0 0 28 28"
              fill="none"
            >
              <circle
                cx="13"
                cy="15"
                r="6.2"
                stroke="#072852"
                strokeWidth="2.8"
              />
              <circle cx="13" cy="15" r="1.8" fill="#0677B6" />
              <line x1="13" y1="2" x2="13" y2="6.2" stroke="#0677B6" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="21.5" y1="15" x2="26.2" y2="15" stroke="#0677B6" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="13" y1="23.5" x2="13" y2="27" stroke="#0677B6" strokeWidth="1.5" strokeLinecap="round" />
              <path
                d="M 8.5 4.8 A 11 11 0 0 1 23.5 13.8"
                stroke="#0677B6"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </div>

        {showSubline && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="hidden sm:inline-block w-3 h-[1px] bg-[#072852]/50" />
            <span
              className={`${
                size === "sm" ? "text-[7.5px]" : "text-[8.5px] sm:text-[9.5px]"
              } font-bold uppercase tracking-[0.11em] text-[#072852] whitespace-nowrap`}
            >
              CBCT • PLANNING • SURGICAL GUIDES • IMPLANTS
            </span>
            <span className="hidden sm:inline-block w-3 h-[1px] bg-[#072852]/50" />
          </div>
        )}
      </div>
    </div>
  );
}
