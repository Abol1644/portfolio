import type { ProjectImage } from './projects'

function diagram(
  file: string,
  animated: boolean,
  alt: string,
  altFa: string,
): ProjectImage {
  return {
    src: `/portfolio/images/projects/codex-cos-team/${file}.svg`,
    width: 1200,
    height: 720,
    diagram: animated ? 'animated' : 'static',
    alt,
    altFa,
  }
}

export const cosDiagrams = {
  overview: diagram(
    '01-overview',
    true,
    'The owner approves the task. Codex sends it through MCP to CoS and reviews the changes.',
    'مالک کار را تأیید می‌کند. کدکس آن را از طریق MCP به CoS می‌فرستد و تغییرات را بازبینی می‌کند.',
  ),
  approval: diagram(
    '02-approval',
    true,
    'Codex proposes a task and selects a session. The owner approves both before dispatch.',
    'کدکس کار را پیشنهاد و جلسه را انتخاب می‌کند. مالک پیش از ارسال هر دو را تأیید می‌کند.',
  ),
  architecture: diagram(
    '03-architecture',
    false,
    'Codex connects to the Python MCP server over STDIO. The server uses HTTP and SSE with CoS and stores task state in SQLite.',
    'کدکس از طریق STDIO به سرور پایتونی MCP وصل می‌شود. سرور با HTTP و SSE به CoS متصل است و وضعیت کار را در SQLite نگه می‌دارد.',
  ),
}

export function diagramUrl(
  image: ProjectImage,
  locale: string,
  still: boolean,
) {
  if (!image.diagram) return image.src
  const hash = [
    locale === 'fa' && 'fa',
    still && image.diagram === 'animated' && 'still',
  ]
    .filter(Boolean)
    .join('-')
  return hash ? image.src + '#' + hash : image.src
}
