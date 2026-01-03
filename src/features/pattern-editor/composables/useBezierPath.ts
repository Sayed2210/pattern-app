import type { BezierSegment } from "../models/BezierSegment"
import type { Point } from "../models/Point"

export function useBezierPath() {

  function movePoint(
    segment: BezierSegment,
    key: keyof BezierSegment,
    newPoint: Point
  ): BezierSegment {
    return {
      ...segment,
      [key]: { ...newPoint },
    }
  }

  function translateSegment(
    segment: BezierSegment,
    delta: Point
  ): BezierSegment {
    const move = (p: Point) => ({
      x: p.x + delta.x,
      y: p.y + delta.y,
    })

    return {
      start: move(segment.start),
      control1: move(segment.control1),
      control2: move(segment.control2),
      end: move(segment.end),
    }
  }

  return {
    movePoint,
    translateSegment,
  }
}
