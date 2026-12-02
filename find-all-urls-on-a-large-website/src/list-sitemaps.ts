// step 2: list the site's sitemap files instead of its pages, for one credit

import { Crawlbrulee } from '@crawlbrulee/sdk'
import { siteFromArgs } from './site.ts'

const crawlbrulee = Crawlbrulee.fromEnv() // reads CRAWLBRULEE_API_KEY
const site = siteFromArgs()

// depth 1: the top sitemap files, and every file they list
const result = await crawlbrulee.map({
  url: site,
  depth: 1,
  entries: 'sitemaps',
})

for (const link of result.links) {
  console.log(link.type.padEnd(14), link.url)
}
