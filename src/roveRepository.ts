const repository = 'haitang000/RoveBrowser'
export const repositoryUrl = `https://github.com/${repository}`
export const commitHistoryUrl = `${repositoryUrl}/commits/main/`

export type DownloadChannel = 'preview' | 'canary'
const artifactsUrl = 'https://hub.haitang000.cn/haitang000/RoveBrowser/-/jobs/artifacts/main/download'
const releasesUrl = `${repositoryUrl}/releases/download`
const previewVersion = '0.1.6-beta1'
export const downloads = {
  preview: {
    windows: `${releasesUrl}/v${previewVersion}/Rove-${previewVersion}-windows-x64-setup.exe`,
    linux: `${releasesUrl}/v${previewVersion}/Rove-${previewVersion}-linux-x64.tar.gz`,
  },
  canary: {
    windows: `${artifactsUrl}?job=windows-installer`,
    linux: `${artifactsUrl}?job=linux-package`,
  },
}

interface GitHubRelease {
  tag_name: string
  assets: { browser_download_url: string }[]
}

export async function fetchPreviewDownloads(signal: AbortSignal) {
  const response = await fetch(`https://api.github.com/repos/${repository}/releases?per_page=10`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
  })
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
  const releases: GitHubRelease[] = await response.json()
  for (const release of releases) {
    if (!/^v\d/.test(release.tag_name)) continue
    const urls = release.assets.map(asset => asset.browser_download_url)
      .filter(url => url.startsWith(`${releasesUrl}/${release.tag_name}/`))
    const windows = urls.find(url => url.endsWith('-windows-x64-setup.exe'))
    const linux = urls.find(url => url.endsWith('-linux-x64.tar.gz'))
    if (windows) return { windows, linux: linux ?? downloads.preview.linux }
  }
  return downloads.preview
}

export interface RepositoryCommit {
  sha: string
  date: string
  author: string
  message: string
}

interface GitHubCommit {
  sha: string
  commit: {
    committer: { date: string }
    author: { name: string }
    message: string
  }
}

export async function fetchRoveCommits(snapshot: RepositoryCommit[], signal: AbortSignal) {
  const commits: RepositoryCommit[] = []
  let revision = 'main'
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/${repository}/commits?sha=${revision}&per_page=100&page=${page}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    })
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
    const entries: GitHubCommit[] = await response.json()
    if (page === 1 && snapshot.length && entries[0]?.sha === snapshot[0].sha) return snapshot
    if (page === 1 && entries.length) revision = entries[0].sha

    for (const { sha, commit } of entries) {
      commits.push({ sha, date: commit.committer.date, author: commit.author.name, message: commit.message })
    }
    if (!response.headers.get('link')?.includes('rel="next"')) return commits
  }
}
