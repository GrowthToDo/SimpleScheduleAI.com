// The top bar's one sentence about whether the data is fresh, built from GET /api/sources.
//
//   SOURCE_NAMES                     the plain name of each data source
//   sourcesLine(sources, names)      {text, problem}: the sentence, and whether anything needs a look
//
// Counted sources are every one except those never pulled (their line in Settings says so). A
// source that needs you to sign in again is counted, and is a problem. A paused desk
// still counts its sources; the line just starts with "Updates are paused."
// (`paused` is the desk-wide switch, set on every row, not a per-source state).
// The pure part is tested in tests/shell.test.mjs.

export const SOURCE_NAMES = {
  gsc: 'Search Console',
  bing: 'Bing Webmaster',
  ga4: 'Google Analytics',
  clarity: 'Clarity',
  local: 'Repo files',
  index: 'Index checks',
  news: 'News feeds',
  dfs: 'AI citation check',
};

const days = (s) => {
  // A stale source with no age at all is told as one day, never as "NaN days".
  const n = Number.isFinite(Number(s.ageHours)) ? Math.max(1, Math.round(Number(s.ageHours) / 24)) : 1;
  return `${n} ${n === 1 ? 'day' : 'days'}`;
};

export function sourcesLine(sources, names = SOURCE_NAMES) {
  const list = sources ?? [];
  const paused = list.some((s) => s.paused) ? 'Updates are paused. ' : '';
  const counted = list.filter((s) => s.status !== 'never');
  if (!counted.length) return { text: `${paused}No data has been pulled yet.`, problem: true };
  const name = (s) => names[s.source] ?? s.source;
  const problems = [];
  let upToDate = 0;
  for (const s of counted) {
    if (s.status === 'stale') problems.push(`${name(s)} has not refreshed for ${days(s)}`);
    else if (s.status === 'failed') problems.push(`${name(s)} failed on its last pull`);
    else if (s.status === 'fresh' && s.error) problems.push(`${name(s)} was pulled with a problem`);
    else if (s.status === 'needs-sign-in') problems.push(`${name(s)} needs you to sign in again`);
    else if (s.status === 'fresh') upToDate += 1;
    else problems.push(`${name(s)} is in an unknown state`);
  }
  if (!problems.length) {
    const fine =
      counted.length === 1 ? 'The 1 data source is up to date.' : `All ${counted.length} data sources are up to date.`;
    return { text: `${paused}${fine}`, problem: false };
  }
  return {
    text: `${paused}${upToDate} of ${counted.length} data sources are up to date. ${problems.join('; ')}.`,
    problem: true,
  };
}
