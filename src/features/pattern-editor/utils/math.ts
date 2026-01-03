import type { Point } from "../models/Point"

export function add(p1: Point, p2: Point): Point {
    return { x: p1.x + p2.x, y: p1.y + p2.y }
}

export function sub(p1: Point, p2: Point): Point {
    return { x: p1.x - p2.x, y: p1.y - p2.y }
}

export function scale(p: Point, factor: number): Point {
    return { x: p.x * factor, y: p.y * factor }
}

export function distance(a: Point, b: Point): number {
    return Math.hypot(a.x - b.x, a.y - b.y)
}
