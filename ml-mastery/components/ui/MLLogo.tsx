import React from "react";

interface MLLogoProps {
    size?: number;
    className?: string;
}

/**
 * ML Mastery logo — GDG / Gemini-style capsule chevrons.
 * Two wide chevrons "< >" formed by 4 thick pill shapes in Google brand
 * colors with dark outlines. Shape is wider than tall (~1.3:1) with pills
 * at ~38° so the chevrons read clearly as < > not ◇.
 */
export function MLLogo({ size = 32, className = "" }: MLLogoProps) {
    return (
        <svg
            width={size * 1.32}
            height={size}
            viewBox="0 0 132 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            {/* ── Dark outlines (rendered first, behind colours) ── */}
            <g stroke="#1a1a1a" strokeWidth="32" strokeLinecap="round">
                <line x1="48" y1="19" x2="15" y2="50" />
                <line x1="15" y1="50" x2="48" y2="81" />
                <line x1="84" y1="19" x2="117" y2="50" />
                <line x1="117" y1="50" x2="84" y2="81" />
            </g>

            {/* ── Coloured capsules (on top of outlines) ── */}
            <g strokeWidth="25" strokeLinecap="round">
                <line x1="48" y1="19" x2="15" y2="50" stroke="#EA4335" />
                <line x1="15" y1="50" x2="48" y2="81" stroke="#4285F4" />
                <line x1="84" y1="19" x2="117" y2="50" stroke="#34A853" />
                <line x1="117" y1="50" x2="84" y2="81" stroke="#FBBC05" />
            </g>
        </svg>
    );
}
