// the site to map, from the command line: pnpm map https://your-site.com
export function siteFromArgs(): string {
  const site = process.argv[2]
  if (!site) {
    console.error('pass the site to map, for example: pnpm map https://your-site.com')
    process.exit(1)
  }
  return site
}
