import type { BezierSegment } from "../models/BezierSegment"

export function useSeamAllowance() {

    function offsetSegment(
        segment: BezierSegment,
        offset: number
    ): BezierSegment {
        const move = (p: { x: number; y: number }) => ({
            x: p.x + offset,
            y: p.y + offset,
        })

        return {
            start: move(segment.start),
            control1: move(segment.control1),
            control2: move(segment.control2),
            end: move(segment.end),
        }
    }

    return { offsetSegment }
}
