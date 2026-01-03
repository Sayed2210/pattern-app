import { ref, computed } from 'vue';
import type { PatternPiece } from '../models/PatternPiece';
import type { Command } from '../models/Command';
import type { Measurement, PointRef } from '../models/Measurement';
import type { Size, GradeRule } from '../models/Grading';
import { distance } from '../utils/math';



const pieces = ref<PatternPiece[]>([
    {
        id: 'front',
        name: 'Front',
        isVisible: true,
        color: '#FF0000',
        position: { x: 100, y: 100 },
        segments: [
            {
                start: { x: 0, y: 0 },
                control1: { x: 50, y: 0 },
                control2: { x: 100, y: 50 },
                end: { x: 100, y: 100 },
            },
            {
                start: { x: 100, y: 100 },
                control1: { x: 100, y: 150 },
                control2: { x: 50, y: 200 },
                end: { x: 0, y: 200 },
            },
            {
                start: { x: 0, y: 200 },
                control1: { x: 0, y: 150 },
                control2: { x: 0, y: 50 },
                end: { x: 0, y: 0 },
            },
        ],
    },
    {
        id: 'back',
        name: 'Back',
        isVisible: false,
        color: '#0000FF',
        position: { x: 300, y: 100 },
        segments: [
            {
                start: { x: 0, y: 0 },
                control1: { x: 50, y: 0 },
                control2: { x: 100, y: 50 },
                end: { x: 100, y: 100 },
            },
            {
                start: { x: 100, y: 100 },
                control1: { x: 100, y: 150 },
                control2: { x: 50, y: 200 },
                end: { x: 0, y: 200 },
            },
            {
                start: { x: 0, y: 200 },
                control1: { x: 0, y: 150 },
                control2: { x: 0, y: 50 },
                end: { x: 0, y: 0 },
            },
        ],
    }
]);

const activePieceId = ref<string>('front');
const history = ref<Command[]>([]);
const future = ref<Command[]>([]);
const measurements = ref<Measurement[]>([]);

// Grading State
const sizes = ref<Size[]>([
    { id: 'base', name: 'M (Base)', stepIndex: 0 }
]);
const activeSizeId = ref<string>('base');
const gradeRules = ref<Record<string, GradeRule>>({});

const zoomLevel = ref(1);


const panOffset = ref({ x: 0, y: 0 });

export function usePatternStore() {
    // Helper to generate consistent point IDs
    function getPointId(pieceId: string, segmentIndex: number, pointType: string) {
        return `${pieceId}-${segmentIndex}-${pointType}`;
    }

    const activePiece = computed(() => pieces.value.find(p => p.id === activePieceId.value));

    const activeSize = computed(() => sizes.value.find(s => s.id === activeSizeId.value) || sizes.value[0]);

    // Computed Geometry for Rendering
    const renderedPieces = computed(() => {
        const currentSize = activeSize.value;
        if (!currentSize || currentSize.stepIndex === 0) return pieces.value;

        return pieces.value.map(piece => {
            const newSegments = piece.segments.map((seg, segIndex) => {
                const processPoint = (originalPoint: { x: number, y: number }, key: string) => {
                    const ruleId = getPointId(piece.id, segIndex, key);
                    const rule = gradeRules.value[ruleId];
                    if (!rule) return { ...originalPoint };

                    return {
                        x: originalPoint.x + (rule.dx * currentSize.stepIndex),
                        y: originalPoint.y + (rule.dy * currentSize.stepIndex)
                    };
                };

                return {
                    start: processPoint(seg.start, 'start'),
                    control1: processPoint(seg.control1, 'control1'),
                    control2: processPoint(seg.control2, 'control2'),
                    end: processPoint(seg.end, 'end')
                };
            });

            return {
                ...piece,
                segments: newSegments
            };
        });
    });


    function setPiece(piece: PatternPiece) {
        const index = pieces.value.findIndex(p => p.id === piece.id);
        if (index !== -1) {
            pieces.value[index] = piece;
        }
    }

    function addPiece(piece: PatternPiece) {
        pieces.value.push(piece);
    }

    function setActivePiece(id: string) {
        activePieceId.value = id;
    }

    function executeCommand(command: Command) {
        command.execute();
        history.value.push(command);
        future.value = []; // Clear redo stack on new action
    }

    function undo() {
        const command = history.value.pop();
        if (command) {
            command.undo();
            future.value.push(command);
        }
    }

    function redo() {
        const command = future.value.pop();
        if (command) {
            command.execute();
            history.value.push(command);
        }
    }

    function addSize(name: string, stepIndex: number) {
        sizes.value.push({
            id: `size-${Date.now()}`,
            name,
            stepIndex
        });
    }

    function updateGradeRule(pieceId: string, segmentIndex: number, pointType: string, dx: number, dy: number) {
        const id = getPointId(pieceId, segmentIndex, pointType);
        gradeRules.value[id] = { pointId: id, dx, dy };
    }

    function resolvePoint(ref: PointRef) {

        const piece = pieces.value.find(p => p.id === ref.pieceId);
        if (!piece) return null;
        // @ts-ignore
        return piece.segments[ref.segmentIndex][ref.pointType];
    }

    function addMeasurement(m: Measurement) {
        measurements.value.push(m);
    }

    function updatePiecePoint(pieceId: string, segmentIndex: number, pointKey: string, newPoint: { x: number, y: number }) {
        const piece = pieces.value.find(p => p.id === pieceId);
        if (!piece || !piece.segments[segmentIndex]) return;

        // Apply change
        // @ts-ignore
        piece.segments[segmentIndex][pointKey] = { ...newPoint };

        // Enforce Constraints
        measurements.value.filter(m => m.locked).forEach(m => {
            // Check if this point is involved
            const isFrom = m.from.pieceId === pieceId && m.from.segmentIndex === segmentIndex && m.from.pointType === pointKey;
            const isTo = m.to.pieceId === pieceId && m.to.segmentIndex === segmentIndex && m.to.pointType === pointKey;

            if (isFrom || isTo) {
                const p1 = resolvePoint(m.from);
                const p2 = resolvePoint(m.to);
                if (!p1 || !p2) return;

                const currentDist = distance(p1, p2);
                const targetDist = m.desiredValue || currentDist; // Should exist if locked

                if (Math.abs(currentDist - targetDist) > 0.1) {
                    // Simple constraint fix: move the point we just moved (or the other one?) 
                    // to satisfy distance.
                    // If we moved 'from', adjust 'from' to be at distance from 'to'. 
                    // But that fights the user.
                    // Usually we adjust the OTHER point.

                    if (isFrom) {
                        // We moved From. Adjust To? Or adjust From?
                        // If I drag From, and it's constrained to To, To should drag along? 
                        // Or From should be clamped?
                        // Let's CLAMP From for now (Rigid Link).
                        // Actually, standard behavior: Drag one, the other follows? Or Rigid Body?
                        // Simple: Clamp dragged point.
                        const scale = targetDist / currentDist;

                        // Vector from To -> From
                        const v = { x: p1.x - p2.x, y: p1.y - p2.y };

                        // p1 = p2 + v * scale
                        p1.x = p2.x + v.x * scale;
                        p1.y = p2.y + v.y * scale;

                    } else if (isTo) {
                        const scale = targetDist / currentDist;
                        const v = { x: p2.x - p1.x, y: p2.y - p1.y };
                        p2.x = p1.x + v.x * scale;
                        p2.y = p1.y + v.y * scale;
                    }
                }
            }
        });
    }

    return {
        pieces,
        activePieceId,
        activePiece,
        history,
        future,
        measurements,
        sizes,
        gradeRules,
        activeSizeId,
        activeSize,
        renderedPieces,


        zoomLevel,
        panOffset,
        setPiece,
        addPiece,
        addMeasurement,
        addSize,
        updateGradeRule,
        setActivePiece,


        executeCommand,
        updatePiecePoint,
        undo,
        redo
    };
}
