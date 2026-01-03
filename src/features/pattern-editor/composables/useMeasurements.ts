import { computed, type Ref } from "vue"
import type { Measurement } from "../models/Measurement"
import type { PatternPiece } from "../models/PatternPiece"
import { distance } from "../utils/math"

export function useMeasurements(measurements: Ref<Measurement[]>, pieces: Ref<PatternPiece[]>) {

    function resolvePoint(ref: any) { // Type as any for now or import PointRef
        const piece = pieces.value.find(p => p.id === ref.pieceId);
        if (!piece) return null;
        // @ts-ignore
        return piece.segments[ref.segmentIndex][ref.pointType];
    }

    const values = computed(() =>
        measurements.value.map(m => {
            const p1 = resolvePoint(m.from);
            const p2 = resolvePoint(m.to);
            const val = (p1 && p2) ? distance(p1, p2) : 0;
            return {
                ...m,
                value: val
            };
        })
    )

    return { values }
}
