import type { Point } from "../models/Point"

export function useGrid(gridSize = 10) {

  function snap(point: Point): Point {
    return {
      x: Math.round(point.x / gridSize) * gridSize,
      y: Math.round(point.y / gridSize) * gridSize,
    }
  }

  return { snap }
}
