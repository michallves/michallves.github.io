import { mkdir, writeFile } from "node:fs/promises";

const login = process.env.GITHUB_LOGIN ?? "michallves";
const token = process.env.CONTRIBUTIONS_TOKEN;
const output = new URL("../public/data/github-contributions.json", import.meta.url);

if (!token) {
  console.log("CONTRIBUTIONS_TOKEN ausente: mantendo os dados estáticos do site.");
  process.exit(0);
}

async function graphql(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-contributions" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  if (!response.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));
  return body.data;
}

const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

try {
  const { user } = await graphql("query($login:String!){user(login:$login){createdAt}}", { login });
  const firstYear = new Date(user.createdAt).getUTCFullYear();
  const lastYear = new Date().getUTCFullYear();
  const years = [];

  for (let year = firstYear; year <= lastYear; year += 1) {
    const from = `${year}-01-01T00:00:00Z`;
    const to = `${year}-12-31T23:59:59Z`;
    const data = await graphql(
      `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}}}}`,
      { login, from, to },
    );
    const calendar = data.user.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks.map((week) => {
      const days = Array(7).fill(null);
      for (const day of week.contributionDays) {
        if (day.date.startsWith(String(year))) days[day.weekday] = [day.contributionCount, levels[day.contributionLevel]];
      }
      return days;
    });
    years.push({ year, total: calendar.totalContributions, weeks });
  }

  const total = years.reduce((sum, entry) => sum + entry.total, 0);
  await mkdir(new URL("./", output), { recursive: true });
  await writeFile(output, JSON.stringify({ updatedAt: new Date().toISOString(), login, total, years }));
  console.log(`Contribuições de ${firstYear} a ${lastYear}: ${total}`);
} catch (error) {
  console.error("Não consegui atualizar as contribuições, mantendo o que já existe:", error.message);
}
