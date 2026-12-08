import type { ReactNode } from 'react'

type Piece = { key: number; node: ReactNode }

/**
 * A very small renderer for the model's light markdown: links, **bold**, *italic* and `code`.
 * It builds React nodes rather than HTML, so nothing from the API is ever executed.
 */
export function ChatText({ text }: { text: string }) {
  const pattern = /(https?:\/\/[^\s]+)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g
  const pieces: Piece[] = []
  let cursor = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) pieces.push({ key: key++, node: text.slice(cursor, match.index) })

    const [, url, bold, italic, code] = match
    if (url) {
      pieces.push({
        key: key++,
        node: (
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        ),
      })
    } else if (bold) {
      pieces.push({ key: key++, node: <strong>{bold}</strong> })
    } else if (italic) {
      pieces.push({ key: key++, node: <em>{italic}</em> })
    } else if (code) {
      pieces.push({ key: key++, node: <code>{code}</code> })
    }

    cursor = match.index + match[0].length
  }

  if (cursor < text.length) pieces.push({ key: key++, node: text.slice(cursor) })

  return <span className="chat-md whitespace-pre-wrap">{pieces.map((piece) => piece.node)}</span>
}
