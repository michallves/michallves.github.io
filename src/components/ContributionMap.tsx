import type { ContributionData } from "@/lib/contributions";
import type { Dictionary, Locale } from "@/lib/dictionary";

type ContributionMapProps = {
  data: ContributionData;
  text: Dictionary;
  locale: Locale;
};

type Cell = { count: number; level: number; date: Date };

function flatten(data: ContributionData): Cell[] {
  const cells: Cell[] = [];
  for (const entry of data.years) {
    const firstIndex = entry.weeks[0].findIndex((day) => day !== null);
    entry.weeks.forEach((week, weekIndex) => {
      week.forEach((day, dayIndex) => {
        if (!day) return;
        const date = new Date(Date.UTC(entry.year, 0, 1 + weekIndex * 7 + dayIndex - firstIndex));
        cells.push({ count: day[0], level: day[1], date });
      });
    });
  }
  return cells;
}

export function ContributionMap({ data, text, locale }: ContributionMapProps) {
  const tag = locale === "pt" ? "pt-BR" : "en-US";
  const numberFormat = new Intl.NumberFormat(tag);
  const updated = new Date(data.updatedAt).toLocaleDateString(tag);
  const cells = flatten(data);

  return (
    <figure className="chart contrib reveal">
      <figcaption className="contrib-head">
        <span>{text.contributions.title}</span>
        <strong>{numberFormat.format(data.total)}</strong>
      </figcaption>
      <div className="contrib-grid" role="img" aria-label={`${text.contributions.title}: ${numberFormat.format(data.total)}`}>
        {cells.map((cell) => (
          <span
            key={cell.date.getTime()}
            className={`cell level-${cell.level}`}
            title={`${cell.count} ${text.contributions.cellLabel} ${cell.date.toLocaleDateString(tag, { timeZone: "UTC" })}`}
          />
        ))}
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
