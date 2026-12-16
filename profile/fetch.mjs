import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "profile", "config.json");
const DATA_DIR = path.join(ROOT, "profile", "data");
const OUT_PATH = path.join(DATA_DIR, "github.json");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const LANG_COLORS = {
  JavaScript: "#F7DF1E",
  Python: "#3572A5",
  HTML: "#E34F26",
  "Jupyter Notebook": "#DA5B0B",
  TypeScript: "#3178C6",
  CSS: "#563D7C",
  SQL: "#4479A1"
};

function computeStreaks(days) {
  // days sorted ascending by date: [{ date, count }]
  let longest = 0;
  let running = 0;
  for (const d of days) {
    if (d.count > 0) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  // Walk backwards; allow today to be 0 if user hasn't committed yet today
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      current++;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }
  return { current, longest };
}

function buildWeekdaysFromDays(days) {
  const wk = [0, 0, 0, 0, 0, 0, 0]; // Sun..Sat
  for (const d of days) {
    const idx = new Date(`${d.date}T00:00:00Z`).getUTCDay();
    wk[idx] += d.count;
  }
  return [
    { day: "Mon", count: wk[1] },
    { day: "Tue", count: wk[2] },
    { day: "Wed", count: wk[3] },
    { day: "Thu", count: wk[4] },
    { day: "Fri", count: wk[5] },
    { day: "Sat", count: wk[6] },
    { day: "Sun", count: wk[0] }
  ];
}

async function fetchLatestShipped(username, token) {
  const headers = { "User-Agent": "profile-cards-generator" };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const repos = await fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=10`, { headers }).then((r) => r.ok ? r.json() : []);
    const target = Array.isArray(repos)
      ? repos.find((r) => r.name.toLowerCase() !== username.toLowerCase()) || repos[0]
      : null;
    if (!target) return null;
    let commitMsg = target.description || "Updated repository";
    const commits = await fetch(`https://api.github.com/repos/${username}/${target.name}/commits?per_page=1`, { headers }).then((r) => r.ok ? r.json() : []);
    if (Array.isArray(commits) && commits[0]?.commit?.message) {
      commitMsg = commits[0].commit.message.split("\n")[0];
    }
    return {
      name: target.name,
      url: target.html_url,
      lang: target.language || "Analytics",
      commitMsg,
      pushedAt: target.pushed_at
    };
  } catch {
    return null;
  }
}

function buildMonthlyFromDays(days) {
  // Aggregate the trailing 12 calendar months ending at the last date in `days`
  const byMonth = new Map();
  for (const d of days) {
    const ym = d.date.slice(0, 7); // YYYY-MM
    byMonth.set(ym, (byMonth.get(ym) || 0) + d.count);
  }
  const sortedYms = [...byMonth.keys()].sort().slice(-12);
  return sortedYms.map((ym) => {
    const monthIdx = parseInt(ym.slice(5, 7), 10) - 1;
    return { month: MONTHS[monthIdx], ym, commits: byMonth.get(ym) || 0 };
  });
}

async function fetchViaGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
          totalCount
          nodes {
            stargazerCount
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
        pullRequests { totalCount }
        issues { totalCount }
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "profile-cards-generator"
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  const u = json.data.user;
  const days = u.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: d.contributionCount === 0 ? 0 : d.contributionCount <= 2 ? 1 : d.contributionCount <= 5 ? 2 : d.contributionCount <= 9 ? 3 : 4
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const langMap = new Map();
  let stars = 0;
  for (const repo of u.repositories.nodes) {
    stars += repo.stargazerCount;
    for (const edge of repo.languages.edges) {
      const prev = langMap.get(edge.node.name) || { name: edge.node.name, color: edge.node.color || LANG_COLORS[edge.node.name] || "#38bdf8", size: 0 };
      prev.size += edge.size;
      langMap.set(edge.node.name, prev);
    }
  }

  const totalLangBytes = [...langMap.values()].reduce((a, b) => a + b.size, 0) || 1;
  const languages = [...langMap.values()]
    .sort((a, b) => b.size - a.size)
    .slice(0, 4)
    .map((l) => ({
      name: l.name,
      color: l.color,
      pct: Math.max(1, Math.round((l.size / totalLangBytes) * 100))
    }));
  // Normalize percentages to sum to 100
  const pctSum = languages.reduce((a, b) => a + b.pct, 0);
  if (languages.length > 0 && pctSum !== 100) {
    languages[0].pct += 100 - pctSum;
  }

  const totalContributions = u.contributionsCollection.contributionCalendar.totalContributions;
  const streaks = computeStreaks(days);
  const latestShipped = await fetchLatestShipped(username, token);

  return {
    source: "graphql",
    updatedAt: new Date().toISOString(),
    totalContributions,
    commits: u.contributionsCollection.totalCommitContributions + u.contributionsCollection.restrictedContributionsCount,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    stars,
    repos: u.repositories.totalCount,
    followers: u.followers.totalCount,
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    languages,
    monthly: buildMonthlyFromDays(days),
    weekdays: buildWeekdaysFromDays(days),
    latestShipped,
    calendarLevels: days.slice(-252).map((d) => d.level)
  };
}

async function fetchPublicFallback(username) {
  // Public GitHub contribution HTML + public REST repos (works locally with zero token)
  const [contribRes, userRes, reposRes] = await Promise.all([
    fetch(`https://github.com/users/${username}/contributions`, { headers: { "User-Agent": "profile-cards-generator" } }),
    fetch(`https://api.github.com/users/${username}`, { headers: { "User-Agent": "profile-cards-generator" } }),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`, { headers: { "User-Agent": "profile-cards-generator" } })
  ]);

  const html = contribRes.ok ? await contribRes.text() : "";
  const userJson = userRes.ok ? await userRes.json() : {};
  const reposJson = reposRes.ok ? await reposRes.json() : [];

  // Parse total contributions in last year
  const totalMatch = html.match(/([\d,]+)\s+contributions\s+in\s+the\s+last\s+year/i);
  const parsedTotal = totalMatch ? parseInt(totalMatch[1].replace(/,/g, ""), 10) : 0;

  // Parse daily cells & tooltips regardless of attribute order
  const dayLevels = new Map();
  const tdRegex = /<td[^>]*class="ContributionCalendar-day"[^>]*>/g;
  let m;
  while ((m = tdRegex.exec(html)) !== null) {
    const tag = m[0];
    const idM = tag.match(/id="([^"]+)"/);
    const dateM = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const lvlM = tag.match(/data-level="(\d)"/);
    if (idM && dateM && lvlM) {
      dayLevels.set(idM[1], { date: dateM[1], level: parseInt(lvlM[1], 10), count: 0 });
    }
  }
  const tipRegex = /<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)</g;
  while ((m = tipRegex.exec(html)) !== null) {
    const entry = dayLevels.get(m[1]);
    if (entry) {
      const cntMatch = m[2].match(/^(\d+)\s+contribution/);
      entry.count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
    }
  }

  const days = [...dayLevels.values()].sort((a, b) => a.date.localeCompare(b.date));
  const sumParsedDays = days.reduce((a, b) => a + b.count, 0);
  const totalContributions = parsedTotal || sumParsedDays;
  const streaks = computeStreaks(days);

  // Aggregate repo languages & stars
  let stars = 0;
  const langCount = new Map();
  for (const r of Array.isArray(reposJson) ? reposJson : []) {
    stars += r.stargazers_count || 0;
    if (r.language) {
      langCount.set(r.language, (langCount.get(r.language) || 0) + Math.max(1, r.size || 1));
    }
  }
  const totalLang = [...langCount.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, val]) => ({
      name,
      color: LANG_COLORS[name] || "#38bdf8",
      pct: Math.max(1, Math.round((val / totalLang) * 100))
    }));
  const pctSum = languages.reduce((a, b) => a + b.pct, 0);
  if (languages.length > 0 && pctSum !== 100) {
    languages[0].pct += 100 - pctSum;
  }

  const latestShipped = await fetchLatestShipped(username, "");

  return {
    source: "public-fallback",
    updatedAt: new Date().toISOString(),
    totalContributions,
    commits: totalContributions,
    prs: 0,
    issues: 0,
    stars,
    repos: userJson.public_repos || (Array.isArray(reposJson) ? reposJson.length : 0),
    followers: userJson.followers || 0,
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    languages: languages.length > 0 ? languages : [
      { name: "JavaScript", color: "#F7DF1E", pct: 53 },
      { name: "Python", color: "#3572A5", pct: 27 },
      { name: "HTML", color: "#E34F26", pct: 13 },
      { name: "Jupyter Notebook", color: "#DA5B0B", pct: 7 }
    ],
    monthly: buildMonthlyFromDays(days),
    weekdays: buildWeekdaysFromDays(days),
    latestShipped,
    calendarLevels: days.slice(-252).map((d) => d.level)
  };
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
  const token = process.env.GITHUB_TOKEN || "";

  await fs.mkdir(DATA_DIR, { recursive: true });

  let data;
  if (token) {
    try {
      data = await fetchViaGraphQL(config.username, token);
      console.log(`Fetched GraphQL stats for ${config.username}: ${data.totalContributions} contributions.`);
    } catch (err) {
      console.warn(`GraphQL fetch failed (${err.message}), falling back to public scrape...`);
      data = await fetchPublicFallback(config.username);
    }
  } else {
    console.log("No GITHUB_TOKEN found; fetching public GitHub profile & contribution calendar...");
    data = await fetchPublicFallback(config.username);
  }

  await fs.writeFile(OUT_PATH, JSON.stringify(data, null, 2));
  console.log(`Saved ${OUT_PATH} (source=${data.source}, total=${data.totalContributions}, longestStreak=${data.longestStreak}d).`);

  // Keep profile/avatar.jpg synced with current GitHub profile picture
  try {
    const avatarRes = await fetch(`https://github.com/${config.username}.png?size=460&t=${Date.now()}`, {
      headers: { "User-Agent": "profile-cards-generator" }
    });
    if (avatarRes.ok) {
      const buf = Buffer.from(await avatarRes.arrayBuffer());
      if (buf.length > 2000) {
        await fs.writeFile(path.join(ROOT, "profile", "avatar.jpg"), buf);
        console.log(`Synced profile/avatar.jpg (${buf.length} bytes).`);
      }
    }
  } catch (err) {
    console.warn(`Avatar sync skipped (${err.message}).`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(0); // Never fail workflow on transient API hiccup
});
