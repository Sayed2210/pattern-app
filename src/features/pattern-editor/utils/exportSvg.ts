import type { PatternPiece } from "../models/PatternPiece"

export function exportSVG(piece: PatternPiece): string {
    const paths = piece.segments.map(seg => `
    M ${seg.start.x} ${seg.start.y}
    C ${seg.control1.x} ${seg.control1.y},
      ${seg.control2.x} ${seg.control2.y},
      ${seg.end.x} ${seg.end.y}
  `).join(" ")

    return `
<svg xmlns="http://www.w3.org/2000/svg">
  <path d="${paths}" fill="none" stroke="black"/>
</svg>
`
}
