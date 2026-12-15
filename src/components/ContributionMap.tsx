import type { ContributionData } from "@/lib/contributions";
import type { Dictionary, Locale } from "@/lib/dictionary";

type ContributionMapProps = {
  data: ContributionData;
  text: Dictionary;
  locale: Locale;
};

export function ContributionMap({ data, text, locale }: ContributionMapProps) {
  const numberFormat = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US");
  const updated = new Date(data.updatedAt).toLocaleDateString(locale === "pt" ? "pt-BR" : "en-US");
  const years = [...data.years].reverse();

  return (
    <figure className="chart contrib reveal">
      <figcaption>{text.dossier.chartTitle}</figcaption>
      <div className="contrib-years">
        {years.map((entry) => (
          <div key={entry.year} className="contrib-year">
            <p className="contrib-head">
              <span>{entry.year}</span>
              <strong>{numberFormat.format(entry.total)}</strong>
            </p>
            <div className="contrib-grid" role="img" aria-label={`${entry.year}: ${numberFormat.format(entry.total)}`}>
              {entry.weeks.map((week, weekIndex) =>
                week.map((day, dayIndex) => (
                  <span
                    key={`${weekIndex}-${dayIndex}`}
                    className={day ? `cell level-${day[1]}` : "cell cell--empty"}
                    title={day ? `${day[0]} ${text.contributions.cellLabel} ${entry.year}` : undefined}
                  />
                )),
              )}
            </div>
          </div>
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
