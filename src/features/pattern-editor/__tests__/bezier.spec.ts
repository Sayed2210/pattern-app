import { describe, it, expect } from "vitest"
import { useBezierPath } from "../composables/useBezierPath"

describe("Bezier Path", () => {
    it("moves a control point correctly", () => {
        const { movePoint } = useBezierPath()

        const segment = {
            start: { x: 0, y: 0 },
            control1: { x: 10, y: 10 },
            control2: { x: 20, y: 20 },
            end: { x: 30, y: 30 },
        }

        const updated = movePoint(segment, "control1", { x: 50, y: 50 })

        expect(updated.control1.x).toBe(50)
        expect(updated.control1.y).toBe(50)
    })
})
