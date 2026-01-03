import type { Point } from "./Point"

export interface BezierSegment {
  start: Point
  control1: Point
  control2: Point
  end: Point
}
