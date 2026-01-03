export interface PointRef {
    pieceId: string
    segmentIndex: number
    pointType: 'start' | 'control1' | 'control2' | 'end'
}

export interface Measurement {
    id: string
    from: PointRef
    to: PointRef
    label: string
    locked: boolean
    desiredValue?: number // If locked, this is the enforced length
}
