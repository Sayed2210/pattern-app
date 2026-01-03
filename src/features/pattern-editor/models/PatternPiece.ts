import type { BezierSegment } from "./BezierSegment"

export interface PatternPiece {
    id: string
    name: string
    segments: BezierSegment[]
    position: { x: number; y: number }
    isVisible: boolean
    color: string
}
