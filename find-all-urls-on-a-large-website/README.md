# 🍮 find all urls on a large website

list every page of a large website, even one with hundreds of thousands of pages, with the crawlbrulee [js/ts sdk](https://www.npmjs.com/package/@crawlbrulee/sdk). the script reads the site's sitemap files one map call at a time, so no single call runs into the map's limits. the article [how to find all urls on a large website with Node.js](https://crawlbrulee.com/blog/find-all-urls-on-a-large-website) explains each step.

this folder isn't a numbered lesson: it's the full code of that article, and it works on any site you give it.

## run it

```bash
pnpm install
export CRAWLBRULEE_API_KEY=cwbl_…   # free key: https://dashboard.crawlbrulee.com/auth/register?utm_source=github&utm_medium=crawl-academy&utm_campaign=crawl-academy-find-all-urls-on-a-large-website
pnpm map https://your-site.com
```

it prints its progress as it goes, and saves every page it found to `output/pages.txt`, one url per line.

## the three scripts

each one takes the site as its only argument.

| command | what it does |
| --- | --- |
| `pnpm check <site>` | one plain map call. prints how many pages it found, and `discovery_cap_reason`: `null` when the map is complete, or the name of the limit that stopped it. |
| `pnpm list-sitemaps <site>` | lists the site's sitemap files instead of its pages, so you can see how the site is laid out before you map it. |
| `pnpm map <site>` | reads every sitemap file, one per call, and saves every page to `output/pages.txt`. |

## how `pnpm map` works

1. **list the top sitemap files.** one call with `depth: 0` and `entries: 'sitemaps'` lists the site's top files without opening them. they start the queue.
2. **read one file per call.** `sitemap_url` starts the map from one file, and `depth: 0` keeps it to that file. a file of pages gives its pages. an index file gives no pages: the files it lists come back in `unread_sitemaps`, and they join the queue. so the script never needs to know how deep the tree goes.
3. **page through big files.** one sitemap file can hold 50,000 pages, and one answer holds 10,000 links at most. so the script asks for `page: 2`, `page: 3` and so on, while `pagination.has_more` is `true`.
4. **slow down when the site asks.** when the site answers with `429 Too Many Requests`, the sdk throws a `RateLimitError`. the script waits for `retryAfterMs` (or a minute) and tries again, up to three times. it also waits one second between files.

## what it costs

a fresh map call is 1 credit, whatever the size of the file (5 when it needs the advanced proxy). so a run costs about 1 credit per sitemap file, plus 1 for the list of top files. later pages of the same file normally come from our cache, for 0 credits, and so does a second run of the same site within 7 days. [credits and caching](https://crawlbrulee.com/docs/map/credits-and-caching) has the full rules.

## on purpose

- **it stops after 100 files** (`maxFiles` in `src/map-large-site.ts`). that keeps a first run small while you check the output. raise it when you're happy.
- **it doesn't remember which files it read.** if two index files list the same file, it reads that file twice. the pages go into a `Set`, so each page is in the list once.
- **a file that can't be read whole goes on a "try again later" list,** printed at the end, instead of back into the queue.
- **it doesn't handle every error.** running out of credits, a sitemap on a host the site's robots.txt doesn't name, and other rare cases end the run with the sdk's error.

## before you map a site

read its `robots.txt` and terms of use, and stay inside them. the [root readme](../README.md#scrape-with-care) has the rules we follow.
