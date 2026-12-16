"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import type { JournalEntry } from "@/types/journal";

interface ProgressChartProps {
  entries: JournalEntry[];
  activeDate: string;
  onSelectDate: (dateKey: string) => void;
}

export function ProgressChart({
  entries,
  activeDate,
  onSelectDate,
}: ProgressChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const scoredEntries = [...entries]
    .filter((entry) => entry.rawText.trim().length > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10);

  if (scoredEntries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#CFC2AA] bg-[#FDFBF7]/75 p-4 text-center text-xs text-[#7A6A53]">
        Save your first analyzed page to plot your daily English progress curve.
      </div>
    );
  }

  const width = 460;
  const height = 185;
  const padLeft = 34;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const minY = 40;
  const maxY = 100;
  const yTicks = [40, 60, 80, 100];

  const getX = (index: number): number => {
    if (scoredEntries.length === 1) return padLeft + innerW / 2;
    return padLeft + (index / (scoredEntries.length - 1)) * innerW;
  };

  const getY = (score: number): number => {
    const clamped = Math.max(minY, Math.min(maxY, score));
    const ratio = (clamped - minY) / (maxY - minY);
    return padTop + innerH - ratio * innerH;
  };

  const buildPath = (selector: (e: JournalEntry) => number): string =>
    scoredEntries
      .map((entry, i) => {
        const x = getX(i).toFixed(1);
        const y = getY(selector(entry)).toFixed(1);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

  const overallPath = buildPath((e) => e.scores.overall);
  const grammarPath = buildPath((e) => e.scores.grammar);
  const vocabPath = buildPath((e) => e.scores.vocabulary);

  const areaPath =
    scoredEntries.length > 1
      ? `${overallPath} L ${getX(scoredEntries.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : "";

  const hoveredEntry =
    hoveredIndex !== null ? scoredEntries[hoveredIndex] ?? null : null;

  return (
    <div className="rounded-xl border border-[#DFD5C0] bg-[#FDFBF7]/92 p-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[#2E6F40]" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E5240]">
            Weekly Score Trend
          </h3>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[#5E5240]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-[2.5px] rounded-full bg-[#26231F]" />
            Overall
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-[2px] rounded-full bg-[#C83E3B]" />
            Grammar
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-[2px] rounded-full bg-[#2E6F40]" />
            Vocab
          </span>
        </div>
      </div>

      <div className="h-5 mb-1 flex items-center justify-between text-[11px] text-[#6B5E4B]">
        {hoveredEntry ? (
          <div className="flex items-center gap-2.5 font-medium text-[#26231F]">
            <span className="px-1.5 py-0.5 rounded bg-[#EFE8D8] text-[10px]">
              {formatShortDate(hoveredEntry.date)}
            </span>
            <span>Overall: {hoveredEntry.scores.overall}</span>
            <span className="text-[#C83E3B]">
              Gram: {hoveredEntry.scores.grammar}
            </span>
            <span className="text-[#2E6F40]">
              Vocab: {hoveredEntry.scores.vocabulary}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-[#8B7D68]">
            Hover or click any day to flip directly to that page
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Daily English score progress line chart"
      >
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#D8E2DC"
                strokeWidth="1"
                strokeDasharray={tick === 40 ? undefined : "3 3"}
              />
              <text
                x={padLeft - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#8B7D68] text-[10px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && (
          <path d={areaPath} fill="#2E6F40" fillOpacity="0.06" stroke="none" />
        )}

        {scoredEntries.length > 1 && (
          <path
            d={grammarPath}
            fill="none"
            stroke="#C83E3B"
            strokeWidth="1.75"
            strokeDasharray="4 3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        )}

        {scoredEntries.length > 1 && (
          <path
            d={vocabPath}
            fill="none"
            stroke="#2E6F40"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        )}

        {scoredEntries.length > 1 && (
          <path
            d={overallPath}
            fill="none"
            stroke="#26231F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {scoredEntries.map((entry, index) => {
          const cx = getX(index);
          const cyOverall = getY(entry.scores.overall);
          const isCurrent = entry.date === activeDate;
          const isHovered = hoveredIndex === index;

          return (
            <g
              key={entry.date}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => onSelectDate(entry.date)}
            >
              {(isHovered || isCurrent) && (
                <line
                  x1={cx}
                  y1={padTop}
                  x2={cx}
                  y2={padTop + innerH}
                  stroke="#E07A5F"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.6"
                />
              )}

              <circle cx={cx} cy={cyOverall} r={14} fill="transparent" />

              {isCurrent && (
                <circle
                  cx={cx}
                  cy={cyOverall}
                  r={7}
                  fill="#FEF08A"
                  stroke="#26231F"
                  strokeWidth="1.5"
                />
              )}

              <circle
                cx={cx}
                cy={cyOverall}
                r={isCurrent || isHovered ? 4.2 : 3.2}
                fill="#26231F"
                stroke="#FDFBF7"
                strokeWidth="1.5"
              />

              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className={`text-[10px] ${
                  isCurrent
                    ? "fill-[#26231F] font-bold"
                    : "fill-[#7A6A53] font-medium"
                }`}
              >
                {formatShortDate(entry.date)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
