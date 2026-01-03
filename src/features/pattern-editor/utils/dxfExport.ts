import type { PatternPiece } from '../models/PatternPiece';
import type { BezierSegment } from '../models/BezierSegment';
import type { Point } from '../models/Point';

function bezierPoint(t: number, p0: number, p1: number, p2: number, p3: number): number {
    return Math.pow(1 - t, 3) * p0 +
        3 * Math.pow(1 - t, 2) * t * p1 +
        3 * (1 - t) * Math.pow(t, 2) * p2 +
        Math.pow(t, 3) * p3;
}

function discretizeSegment(seg: BezierSegment, steps: number = 20): Point[] {
    const points: Point[] = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        points.push({
            x: bezierPoint(t, seg.start.x, seg.control1.x, seg.control2.x, seg.end.x),
            y: bezierPoint(t, seg.start.y, seg.control1.y, seg.control2.y, seg.end.y)
        });
    }
    return points;
}

export function exportToDXF(pieces: PatternPiece[]): string {
    let dxf = "0\nSECTION\n2\nENTITIES\n";

    pieces.filter(p => p.isVisible).forEach((piece, index) => {
        // We will simple use POLYLINE/VERTEX for compatibility
        // For each segment, we discretize it.
        // Or we can try to make a continuous polyline if segments are connected.
        // For now, treat each segment as a polyline (not efficient but works).

        // Actually, let's group by piece.
        dxf += "0\nPOLYLINE\n";
        dxf += "8\n" + (piece.name || ('Layer' + index)) + "\n"; // Layer name
        dxf += "66\n1\n"; // Entities follow
        dxf += "70\n8\n"; // 3D Polyline flag (or 0 for 2D) - 8 is 3D, let's use 0.
        // 10, 20, 30 are start point - usually 0,0,0 for wrapper
        dxf += "10\n0.0\n20\n0.0\n30\n0.0\n";

        piece.segments.forEach(seg => {
            const pts = discretizeSegment(seg);
            // Translate by piece position
            const transPts = pts.map(p => ({
                x: p.x + piece.position.x,
                y: p.y - piece.position.y // Invert Y for DXF usually? DXF Y is up. Canvas Y is down.
            }));

            // If we want a continuous one, we should avoid duplicating start/end points.
            // But here we doing one polyline per piece, so we just dump all points?
            // Bezier end of prev should match start of current.
            // Let's assume they are connected.

            transPts.forEach(p => {
                dxf += "0\nVERTEX\n";
                dxf += "8\n" + (piece.name || ('Layer' + index)) + "\n";
                dxf += `10\n${p.x.toFixed(4)}\n`;
                dxf += `20\n${-p.y.toFixed(4)}\n`; // Invert Y
                dxf += "30\n0.0\n";
            });
        });

        dxf += "0\nSEQEND\n";
    });

    dxf += "0\nENDSEC\n0\nEOF\n";
    return dxf;
}
