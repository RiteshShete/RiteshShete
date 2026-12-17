// Pulls real numbers from GitHub with the signed-in `gh` CLI and writes data/activity.json.
// Nothing here is estimated: every figure comes straight from the GitHub API.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const LOGIN = 'RiteshShete'
const gh = (...args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }))

const user = gh('api', 'graphql', '-f', `query={user(login:"${LOGIN}"){contributionsCollection{totalCommitContributions totalPullRequestContributions contributionCalendar{totalContributions}} repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount}}}`).data.user
const repos = gh('repo', 'list', LOGIN, '--visibility', 'public', '--limit', '100', '--json', 'name,isFork')
const bytes = {}
for (const r of repos.filter((r) => !r.isFork)) {
  const langs = gh('api', `repos/${LOGIN}/${r.name}/languages`)
  for (const [k, v] of Object.entries(langs)) bytes[k] = (bytes[k] ?? 0) + v
}
const total = Object.values(bytes).reduce((a, b) => a + b, 0)
const languages = Object.entries(bytes)
  .sort((a, b) => b[1] - a[1])
  .map(([name, n]) => ({ name, pct: (n / total) * 100 }))

const data = {
  fetchedAt: new Date().toISOString().slice(0, 10),
  contributionsLastYear: user.contributionsCollection.contributionCalendar.totalContributions,
  pullRequestsLastYear: user.contributionsCollection.totalPullRequestContributions,
  publicRepos: user.repositories.totalCount,
  languages,
}
fs.writeFileSync(new URL('./data/activity.json', import.meta.url), JSON.stringify(data, null, 2) + '\n')
console.log(data)
