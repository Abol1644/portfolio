import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { HeroContent } from './HeroContent'

const artwork = readFileSync(
  join(process.cwd(), 'design', 'ascii-art.txt'),
  'utf8',
)
export function Hero() {
  return <HeroContent artwork={artwork} />
}
