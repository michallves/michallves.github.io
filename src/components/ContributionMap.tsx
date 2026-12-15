"use client";

import { useEffect, useRef } from "react";
import type { ContributionData, ContributionDay } from "@/lib/contributions";
import type { Dictionary, Locale } from "@/lib/dictionary";

type ContributionMapProps = {
  data: ContributionData;
  text: Dictionary;
  locale: Locale;
};

type Column = { day: ContributionDay; date: Date }[];

// Emenda as semanas de todos os anos como o GitHub faz: a semana do dia 31/12 e a do dia 01/01 são a mesma coluna
function buildColumns(data: ContributionData): Column[] {
  const columns: Column[] = [];
  for (const entry of data.years) {
    const firstIndex = entry.weeks[0].findIndex((day) => day !== null);
    entry.weeks.forEach((week, weekIndex) => {
      const column: Column = week.map((day, dayIndex) => ({
        day,
        date: new Date(Date.UTC(entry.year, 0, 1 + weekIndex * 7 + dayIndex - firstIndex)),
      }));
      const previous = columns[columns.length - 1];
      if (weekIndex === 0 && previous && previous.some((cell) => cell.day === null)) {
        column.forEach((cell, index) => {
          if (cell.day) previous[index] = cell;
        });
      } else {
        columns.push(column);
      }
    });
  }
  return columns;
}

export function ContributionMap({ data, text, locale }: ContributionMapProps) {
  const tag = locale === "pt" ? "pt-BR" : "en-US";
  const numberFormat = new Intl.NumberFormat(tag);
  const updated = new Date(data.updatedAt).toLocaleDateString(tag);
  const columns = buildColumns(data);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, []);

  return (
    <figure className="chart contrib reveal">
      <figcaption className="contrib-head">
        <span>{text.contributions.title}</span>
        <strong>{numberFormat.format(data.total)}</strong>
      </figcaption>
      <div ref={scroller} className="contrib-scroll">
        <div className="contrib-grid" role="img" aria-label={`${text.contributions.title}: ${numberFormat.format(data.total)}`}>
          {columns.map((column, columnIndex) =>
            column.map((cell, rowIndex) => (
              <span
                key={`${columnIndex}-${rowIndex}`}
                className={cell.day ? `cell level-${cell.day[1]}` : "cell cell--empty"}
                title={
                  cell.day
                    ? `${cell.day[0]} ${text.contributions.cellLabel} ${cell.date.toLocaleDateString(tag, { timeZone: "UTC" })}`
                    : undefined
                }
              />
            )),
          )}
        </div>
      </div>
      <div className="contrib-legend" aria-hidden="true">
        <span>{text.contributions.less}</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className={`cell level-${level}`} />
        ))}
        <span>{text.contributions.more}</span>
      </div>
      <p className="chart-note">
        {text.contributions.updated} {updated}
      </p>
    </figure>
  );
}
