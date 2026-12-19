// The top bar's one sentence about whether the data is fresh, built from GET /api/sources.
//
//   SOURCE_NAMES                     the plain name of each data source
//   sourcesLine(sources, names, {refreshing})  {text, problem}: the sentence, and whether anything needs a look
//
// Counted sources are every one except those never pulled (their line in Settings says so). A
// source that needs you to sign in again is counted, and is a problem. The AI citation check runs only
// when you press its button, so an old one is a note after the sentence, never a problem. A paused desk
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

// How long ago a source was pulled, in the words a person would use: hours under a day (never
// "1 day" for a source pulled this morning), whole days after that, "a while" when there is no age.
const age = (s) => {
  if (s.ageHours === null || s.ageHours === undefined || !Number.isFinite(Number(s.ageHours))) return 'a while';
  const hours = Math.max(1, Math.round(Number(s.ageHours)));
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  const n = Math.round(hours / 24);
  return `${n} ${n === 1 ? 'day' : 'days'}`;
};

// The AI citation check (dfs) costs money, so it runs only when the founder presses Run citation
// check. Being old is not a refresh problem: it gets a plain note, never a count against the line.
const ON_REQUEST = 'dfs';

// `refreshing`: a refresh is running now, so the line says so instead of reporting a state that is
// about to change.
export function sourcesLine(sources, names = SOURCE_NAMES, { refreshing = false } = {}) {
  const list = sources ?? [];
  const paused = list.some((s) => s.paused) ? 'Updates are paused. ' : '';
  if (refreshing) return { text: `${paused}Updating the data now.`, problem: false };
  const counted = list.filter((s) => s.status !== 'never');
  if (!counted.length) return { text: `${paused}No data has been pulled yet.`, problem: true };
  const name = (s) => names[s.source] ?? s.source;
  const problems = [];
  const notes = [];
  let upToDate = 0;
  for (const s of counted) {
    if (s.status === 'stale' && s.source === ON_REQUEST) {
      upToDate += 1;
      notes.push(`${name(s)} was last run ${age(s)} ago. It runs only when you press Run citation check.`);
    } else if (s.status === 'stale') problems.push(`${name(s)} has not refreshed for ${age(s)}`);
    else if (s.status === 'failed') problems.push(`${name(s)} failed on its last pull`);
    else if (s.status === 'fresh' && s.error) problems.push(`${name(s)} was pulled with a problem`);
    else if (s.status === 'needs-sign-in') problems.push(`${name(s)} needs you to sign in again`);
    else if (s.status === 'fresh') upToDate += 1;
    else problems.push(`${name(s)} is in an unknown state`);
  }
  const note = notes.length ? ` ${notes.join(' ')}` : '';
  if (!problems.length) {
    const fine =
      counted.length === 1 ? 'The 1 data source is up to date.' : `All ${counted.length} data sources are up to date.`;
    return { text: `${paused}${fine}${note}`, problem: false };
  }
  return {
    text: `${paused}${upToDate} of ${counted.length} data sources are up to date. ${problems.join('; ')}.${note}`,
    problem: true,
  };
}
