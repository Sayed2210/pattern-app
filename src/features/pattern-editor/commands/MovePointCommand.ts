import type { Command } from '../models/Command';
import type { PatternPiece } from '../models/PatternPiece';
import type { Point } from '../models/Point';

export class MovePointCommand implements Command {
    private piece: PatternPiece;
    private segmentIndex: number;
    private pointKey: 'start' | 'control1' | 'control2' | 'end';
    private oldPoint: Point;
    private newPoint: Point;

    constructor(
        piece: PatternPiece,
        segmentIndex: number,
        pointKey: 'start' | 'control1' | 'control2' | 'end',
        oldPoint: Point,
        newPoint: Point
    ) {
        this.piece = piece;
        this.segmentIndex = segmentIndex;
        this.pointKey = pointKey;
        this.oldPoint = oldPoint;
        this.newPoint = newPoint;
    }

    execute(): void {
        const segment = this.piece.segments[this.segmentIndex];
        if (segment) {
            segment[this.pointKey] = { ...this.newPoint };
        }
    }

    undo(): void {
        const segment = this.piece.segments[this.segmentIndex];
        if (segment) {
            segment[this.pointKey] = { ...this.oldPoint };
        }
    }
}
