import { ref } from "vue"
import type { Point } from "../models/Point"

export function useDrag() {
    const isDragging = ref(false)
    const lastPos = ref<Point | null>(null)

    function startDrag(point: Point) {
        isDragging.value = true
        lastPos.value = point
    }

    function drag(current: Point): Point | null {
        if (!isDragging.value || !lastPos.value) return null

        const delta = {
            x: current.x - lastPos.value.x,
            y: current.y - lastPos.value.y,
        }

        lastPos.value = current
        return delta
    }

    function endDrag() {
        isDragging.value = false
        lastPos.value = null
    }

    return {
        isDragging,
        startDrag,
        drag,
        endDrag,
    }
}
