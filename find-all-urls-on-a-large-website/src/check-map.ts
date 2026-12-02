// step 1: one plain map call, and the field that says whether it was complete

import { Crawlbrulee } from '@crawlbrulee/sdk'
import { siteFromArgs } from './site.ts'

const crawlbrulee = Crawlbrulee.fromEnv() // reads CRAWLBRULEE_API_KEY
const site = siteFromArgs()

const result = await crawlbrulee.map({ url: site })

console.log(result.links.length, 'pages')
// null: the map is complete. anything else names the limit that stopped it
console.log('stopped by:', result.response_meta.truncation.discovery_cap_reason)
