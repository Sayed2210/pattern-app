export interface GradeRule {
    pointId: string; // Identifier for the point (e.g. "pieceId-segmentIndex-pointType")
    dx: number; // Horizontal step per size increment
    dy: number; // Vertical step per size increment
}

export interface Size {
    id: string;
    name: string;
    stepIndex: number; // e.g. Base=0, S=-1, XS=-2, L=1, XL=2
}

export interface GradingData {
    sizes: Size[];
    rules: Record<string, GradeRule>; // Keyed by pointId
    baseSizeId: string;
}
