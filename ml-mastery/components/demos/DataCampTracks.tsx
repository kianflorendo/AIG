"use client";

import React from "react";
import Image from "next/image";
import { ExternalLink, Clock, BookOpen, Layers, ChevronRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { datacampTracks, DataCampCourse } from "@/data/datacamp-tracks";

interface DataCampTracksProps {
  demoSlug: string;
}

const difficultyConfig: Record<string, { color: string; bg: string; border: string }> = {
  Beginner: {
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
  },
  Intermediate: {
    color: "text-sky-400",
    bg: "bg-sky-400/10",
    border: "border-sky-400/20",
  },
  Advanced: {
    color: "text-violet-400",
    bg: "bg-violet-400/10",
    border: "border-violet-400/20",
  },
};

function CourseCard({ course }: { course: DataCampCourse }) {
  const diff = difficultyConfig[course.difficulty];
  const isTrack = course.type === "track";

  return (
    <a
      href={course.url}
      target="_blank"
      rel="noopener noreferrer"
      className="
        group relative flex flex-col gap-3 p-5 rounded-2xl
        border border-border/40 bg-card/60 backdrop-blur-sm
        hover:border-[#03EF62]/40 hover:bg-[#03EF62]/5
        hover:shadow-[0_0_24px_rgba(3,239,98,0.08)]
        hover:-translate-y-1
        transition-all duration-300 ease-out
        cursor-pointer overflow-hidden
      "
    >
      {/* Track highlight bar */}
      {isTrack && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#03EF62]/60 via-[#03EF62] to-[#03EF62]/60" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`
              flex-shrink-0 p-1.5 rounded-lg
              ${isTrack ? "bg-[#03EF62]/15 text-[#03EF62]" : "bg-primary/10 text-primary"}
              group-hover:scale-110 transition-transform duration-200
            `}
          >
            {isTrack ? <Layers className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <span
              className={`
                inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide
                ${isTrack
                  ? "bg-[#03EF62]/15 text-[#03EF62] border border-[#03EF62]/25"
                  : "bg-primary/10 text-primary border border-primary/20"
                }
              `}
            >
              {isTrack ? "Career/Skill Track" : "Course"}
            </span>
          </div>
        </div>

        <ExternalLink className="w-4 h-4 text-muted-foreground/40 group-hover:text-[#03EF62] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0 mt-0.5" />
      </div>

      {/* Title */}
      <h3 className="text-sm font-bold text-foreground group-hover:text-[#03EF62] transition-colors duration-200 leading-snug">
        {course.title}
      </h3>

      {/* Description */}
      <p className="text-xs text-muted-foreground leading-relaxed flex-1">
        {course.description}
      </p>

      {/* Footer pills */}
      <div className="flex items-center gap-2 flex-wrap pt-1">
        <span
          className={`
            inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium border
            ${diff.color} ${diff.bg} ${diff.border}
          `}
        >
          <Star className="w-2.5 h-2.5" />
          {course.difficulty}
        </span>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium border border-border/50 bg-secondary/40 text-muted-foreground">
          <Clock className="w-2.5 h-2.5" />
          {course.duration}
        </span>

        <span className="ml-auto text-[10px] text-[#03EF62]/0 group-hover:text-[#03EF62]/80 font-medium flex items-center gap-0.5 transition-all duration-200">
          Start now <ChevronRight className="w-3 h-3" />
        </span>
      </div>
    </a>
  );
}

export function DataCampTracks({ demoSlug }: DataCampTracksProps) {
  const mapping = datacampTracks[demoSlug];

  if (!mapping) return null;

  return (
    <section
      id="datacamp-tracks"
      className="mt-12 scroll-mt-24"
      aria-label="DataCamp Learning Tracks"
    >
      {/* Divider with label */}
      <div className="relative flex items-center gap-4 mb-8">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#03EF62]/30 to-transparent" />
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#03EF62]/25 bg-[#03EF62]/5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#03EF62] animate-pulse" />
          <span className="text-xs font-semibold text-[#03EF62] uppercase tracking-widest whitespace-nowrap">
            Go Deeper
          </span>
        </div>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#03EF62]/30 to-transparent" />
      </div>

      {/* Section header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">
            Learn{" "}
            <span className="text-[#03EF62]">{mapping.demoTitle}</span>{" "}
            on DataCamp
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl">
            Curated courses and career tracks to take your understanding from
            this demo to real-world mastery. All links open directly on DataCamp.
          </p>
        </div>

        <a
          href="https://www.datacamp.com"
          target="_blank"
          rel="noopener noreferrer"
          className="
            flex items-center justify-center p-2 rounded-xl
            border border-border/40 bg-card/60 hover:border-[#03EF62]/40
            transition-all duration-200 group flex-shrink-0 self-start sm:self-auto
          "
          title="Visit DataCamp"
        >
          <Image
            src="/datacamp.png"
            alt="DataCamp"
            width={96}
            height={96}
            className="object-contain opacity-80 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"
          />
        </a>
      </div>

      {/* Course grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mapping.courses.map((course) => (
          <CourseCard key={course.url} course={course} />
        ))}
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <div className="flex-1 h-px bg-border/30" />
        <a
          href={`https://www.datacamp.com/search?q=${encodeURIComponent(mapping.demoTitle)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="
            flex items-center gap-2 px-5 py-2 rounded-full text-xs font-medium
            border border-[#03EF62]/30 bg-[#03EF62]/5
            text-[#03EF62] hover:bg-[#03EF62]/15 hover:border-[#03EF62]/60
            transition-all duration-200
          "
        >
          <Image
            src="/datacamp.png"
            alt="DataCamp"
            width={20}
            height={20}
            className="object-contain opacity-70 rounded-sm"
          />
          <span>Browse all {mapping.demoTitle} courses</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <div className="flex-1 h-px bg-border/30" />
      </div>
    </section>
  );
}
