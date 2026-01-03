import type { PatternPiece } from "./PatternPiece"
import type { GradingData } from "./Grading"

export interface PatternDocument {
    id: string
    name: string
    pieces: PatternPiece[]
    grading?: GradingData
}
