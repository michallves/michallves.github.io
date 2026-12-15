import type { ContributionData } from "@/lib/contributions";
import type { Dictionary, Locale } from "@/lib/dictionary";

type ContributionMapProps = {
  data: ContributionData;
  text: Dictionary;
  locale: Locale;
};

// Ano de 365 dias que começa no domingo: dá o desenho de 53 colunas x 7 linhas do GitHub
const REFERENCE_YEAR = 2023;
const DAY = 86_400_000;

type Cell = { sum: number; level: number; date: Date };

// Soma, para cada dia do calendário (ex.: 15 de dezembro), as contribuições de todos os anos
function sumByCalendarDay(data: ContributionData) {
  const sums = new Map<string, number>();
  for (const entry of data.years) {
    const firstIndex = entry.weeks[0].findIndex((day) => day !== null);
    entry.weeks.forEach((week, weekIndex) => {
      week.forEach((day, dayIndex) => {
        if (!day) return;
        const date = new Date(Date.UTC(entry.year, 0, 1 + weekIndex * 7 + dayIndex - firstIndex));
        const month = date.getUTCMonth();
        // 29 de fevereiro entra em 28 de fevereiro
        const key = month === 1 && date.getUTCDate() === 29 ? "1-28" : `${month}-${date.getUTCDate()}`;
        sums.set(key, (sums.get(key) ?? 0) + day[0]);
      });
    });
  }
  return sums;
}

function buildCells(data: ContributionData): Cell[] {
  const sums = sumByCalendarDay(data);
  const start = Date.UTC(REFERENCE_YEAR, 0, 1);
  const cells: Cell[] = [];
  for (let offset = 0; offset < 365; offset += 1) {
    const date = new Date(start + offset * DAY);
    cells.push({ sum: sums.get(`${date.getUTCMonth()}-${date.getUTCDate()}`) ?? 0, level: 0, date });
  }
  const nonZero = cells.map((cell) => cell.sum).filter((sum) => sum > 0).sort((a, b) => a - b);
  const cut = (ratio: number) => nonZero[Math.min(nonZero.length - 1, Math.floor(nonZero.length * ratio))];
  const [q1, q2, q3] = [cut(0.25), cut(0.5), cut(0.75)];
  for (const cell of cells) {
    cell.level = cell.sum === 0 ? 0 : cell.sum <= q1 ? 1 : cell.sum <= q2 ? 2 : cell.sum <= q3 ? 3 : 4;
  }
  return cells;
}

export function ContributionMap({ data, text, locale }: ContributionMapProps) {
  const tag = locale === "pt" ? "pt-BR" : "en-US";
  const numberFormat = new Intl.NumberFormat(tag);
  const updated = new Date(data.updatedAt).toLocaleDateString(tag);
  const cells = buildCells(data);
  const months = Array.from({ length: 12 }, (_, month) => {
    const offset = Math.round((Date.UTC(REFERENCE_YEAR, month, 1) - Date.UTC(REFERENCE_YEAR, 0, 1)) / DAY);
    return {
      column: Math.floor(offset / 7) + 1,
      label: new Date(Date.UTC(REFERENCE_YEAR, month, 1)).toLocaleDateString(tag, { month: "short", timeZone: "UTC" }).replace(".", ""),
    };
  });

  return (
    <figure className="chart contrib reveal">
      <figcaption className="contrib-head">
        <span>{text.contributions.title}</span>
        <strong>{numberFormat.format(data.total)}</strong>
      </figcaption>
      <div className="contrib-months" aria-hidden="true">
        {months.map((month) => (
          <span key={month.label} style={{ gridColumn: month.column }}>
            {month.label}
          </span>
        ))}
      </div>
      <div className="contrib-grid" role="img" aria-label={`${text.contributions.title}: ${numberFormat.format(data.total)}`}>
        {cells.map((cell) => (
          <span
            key={cell.date.getTime()}
            className={`cell level-${cell.level}`}
            title={`${cell.sum} ${text.contributions.cellLabel} ${cell.date.toLocaleDateString(tag, { day: "numeric", month: "long", timeZone: "UTC" })} (${text.contributions.allYears})`}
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
