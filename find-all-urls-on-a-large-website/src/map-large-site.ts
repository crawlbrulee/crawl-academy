// step 3: read every sitemap file, one per map call, and save every page to output/pages.txt

import { Crawlbrulee, RateLimitError } from '@crawlbrulee/sdk'
import type { MapRequest, MapResponse } from '@crawlbrulee/sdk'
import { mkdir, writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { siteFromArgs } from './site.ts'

const crawlbrulee = Crawlbrulee.fromEnv() // reads CRAWLBRULEE_API_KEY

const site = siteFromArgs()
const maxFiles = 100 // stop after this many sitemap files, so a test run stays small

// one map call. when the site asks us to slow down, wait and try again
async function mapWithRetry(request: MapRequest): Promise<MapResponse> {
  let attempt = 1
  while (true) {
    try {
      return await crawlbrulee.map(request)
    } catch (error) {
      if (error instanceof RateLimitError && attempt < 3) {
        const waitMs = error.retryAfterMs ?? 60_000
        console.log(`too many requests, waiting ${waitMs / 1000} s`)
        await wait(waitMs)
        attempt++
      } else {
        throw error
      }
    }
  }
}

// read one sitemap file, page by page, and add its pages to the set.
// returns the sitemap files this file lists, which the call did not read
async function readSitemapFile(file: string, pages: Set<string>): Promise<string[]> {
  let page = 1
  while (true) {
    const result = await mapWithRetry({
      url: site,
      sitemap_url: file,
      depth: 0, // this file only
      entries: 'pages', // pages only; the files an index lists come back in unread_sitemaps
      max_results: 50_000, // the default is 5,000, and one file holds 50,000 at most
      limit: 10_000, // the most links one page of the answer can hold
      page,
    })

    for (const link of result.links) {
      pages.add(link.url)
    }

    if (!result.response_meta.pagination.has_more) {
      return result.response_meta.truncation.unread_sitemaps
    }
    page++
  }
}

// list the site's top sitemap files, without reading them
const top = await mapWithRetry({ url: site, depth: 0, entries: 'sitemaps' })

const queue: string[] = []
for (const link of top.links) {
  queue.push(link.url)
}

// read the files one by one. every file a call leaves unread joins the queue
const pages = new Set<string>()
const tryLater: string[] = []
let filesRead = 0

// this loop also visits the files we add to the queue on the way
for (const file of queue) {
  if (filesRead >= maxFiles) {
    console.log(`stopped after ${maxFiles} files, ${queue.length - filesRead} still in the queue`)
    break
  }

  const unread = await readSitemapFile(file, pages)
  for (const next of unread) {
    if (next === file) {
      tryLater.push(file) // this file couldn't be read whole this time
    } else {
      queue.push(next) // a file this one lists
    }
  }
  filesRead++
  console.log(`${filesRead} files read, ${pages.size} pages so far`)

  await wait(1000) // one file a second is kind to the site
}

await mkdir('output', { recursive: true })
await writeFile('output/pages.txt', [...pages].join('\n'))
console.log(pages.size, 'pages, saved to output/pages.txt')
console.log(tryLater.length, 'files to try again later:', tryLater)
