import type { PatternPiece } from "../models/PatternPiece"

const GRADING_FACTORS = {
    S: 0.95,
    M: 1,
    L: 1.05,
    XL: 1.1,
}

export function useGrading() {

    function grade(
        piece: PatternPiece,
        size: keyof typeof GRADING_FACTORS
    ): PatternPiece {
        const factor = GRADING_FACTORS[size]

        return {
            ...piece,
            segments: piece.segments.map(seg => ({
                start: scale(seg.start),
                control1: scale(seg.control1),
                control2: scale(seg.control2),
                end: scale(seg.end),
            })),
        }

        function scale(p: { x: number; y: number }) {
            return {
                x: p.x * factor,
                y: p.y * factor,
            }
        }
    }

    return { grade }
}
