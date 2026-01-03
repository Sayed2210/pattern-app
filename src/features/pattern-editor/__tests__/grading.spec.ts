import { describe, it, expect } from "vitest"
import { useGrading } from "../composables/useGrading"

describe("Grading", () => {
    it("scales pattern correctly", () => {
        const { grade } = useGrading()

        const piece = {
            id: "1",
            name: "Test",
            position: { x: 0, y: 0 },
            segments: [{
                start: { x: 10, y: 10 },
                control1: { x: 20, y: 20 },
                control2: { x: 30, y: 30 },
                end: { x: 40, y: 40 },
            }]
        }

        const graded = grade(piece, "L")

        expect(graded.segments[0]?.start.x).toBeGreaterThan(10)
    })
})
