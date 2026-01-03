import { describe, it, expect } from 'vitest';
import { usePatternStore } from '../patternStore';

describe('patternStore', () => {
    const store = usePatternStore();

    // Reset state before each test if possible
    // Since state is global constants in the module, we might need to manually reset them
    // or expose a reset function. For now, we'll just manipulate them assuming standard flow.

    it('initializes with default pieces', () => {
        expect(store.pieces.value.length).toBeGreaterThan(0);
        expect(store.activePieceId.value).toBeTruthy();
    });

    it('can add a new size', () => {
        const initialCount = store.sizes.value.length;
        store.addSize('Large', 1);
        expect(store.sizes.value.length).toBe(initialCount + 1);
        expect(store.sizes.value.find(s => s.name === 'Large')).toBeTruthy();
    });

    it('calculates graded points correctly', () => {
        // Setup: Active Piece, Base Size
        store.activeSizeId.value = 'base'; // Base size (step 0)
        const piece = store.pieces.value[0];
        const segIndex = 0;

        if (!piece) throw new Error("Piece not found");
        // Define a rule: Move Start point X by 10 per step
        store.updateGradeRule(piece.id, segIndex, 'start', 10, 0);

        // Verify Base Size (No change)
        let rendered = store.renderedPieces.value.find(p => p.id === piece.id);
        if (!rendered) throw new Error("Rendered piece not found");
        expect(rendered?.segments[0]?.start?.x).toBe(piece.segments[0]?.start?.x);

        // Switch to Large (Step 1) created in previous test
        // wait, we need to ensure we use the size we just added or add a new one
        store.addSize('TestSize', 1);
        const testSize = store.sizes.value.find(s => s.name === 'TestSize');
        if (!testSize) throw new Error("Size not created");

        store.activeSizeId.value = testSize.id;

        // Check Rendered Geometry
        rendered = store.renderedPieces.value.find(p => p.id === piece.id);
        if (!rendered && !piece) throw new Error("Rendered piece not found");
        expect(rendered?.segments[0]?.start?.x).toBe(piece?.segments[0]?.start?.x + 10);
    });

    it('can add measurements', () => {
        const initialCount = store.measurements.value.length;
        const p = store.pieces.value[0];
        if (!p) throw new Error("Piece not found");
        store.addMeasurement({
            id: 'test-m',
            label: 'Test',
            from: { pieceId: p.id, segmentIndex: 0, pointType: 'start' },
            to: { pieceId: p.id, segmentIndex: 0, pointType: 'end' },
            locked: false
        });
        expect(store.measurements.value.length).toBe(initialCount + 1);
    });
});
