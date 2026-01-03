import { ref } from "vue"

export function useViewport() {
    const scale = ref(1)
    const offset = ref({ x: 0, y: 0 })

    function zoom(delta: number) {
        scale.value = Math.min(5, Math.max(0.2, scale.value + delta))
    }

    function pan(dx: number, dy: number) {
        offset.value.x += dx
        offset.value.y += dy
    }

    return { scale, offset, zoom, pan }
}
