export const useTruncateObserver = (target: Ref<HTMLElement | null>) => {
    const isTruncated = ref(false)

    const isClient = typeof window !== 'undefined' && typeof document !== 'undefined'

    let elementResize: ResizeObserver | null = null
    let parentResize: ResizeObserver | null = null
    let mutationObserver: MutationObserver | null = null
    let cleanupFontsReady: (() => void) | null = null

    let scheduled = false

    const disconnectAll = () => {
        elementResize?.disconnect()
        parentResize?.disconnect()
        mutationObserver?.disconnect()
        elementResize = null
        parentResize = null
        mutationObserver = null
        if (cleanupFontsReady) {
            cleanupFontsReady()
            cleanupFontsReady = null
        }
    }

    const measure = (el: HTMLElement) => {
        // If invisible (e.g. display:none) measurements are unreliable
        if (!el.isConnected || el.offsetParent === null) {
            isTruncated.value = false
            return
        }
        // force layout by reading sizes
        const truncated = el.scrollWidth > el.clientWidth + 1
        isTruncated.value = truncated
    }

    const scheduleMeasure = (el: HTMLElement) => {
        if (scheduled) return
        scheduled = true
        // Batch bursts of mutations/resizes into a single frame
        requestAnimationFrame(() => {
            scheduled = false
            measure(el)
        })
    }

    const setupObservers = (el: HTMLElement) => {
        if (!isClient) return

        disconnectAll()

        // Initial measure after nextTick + fonts loaded (helps when webfonts change text metrics)
        const runInitial = async () => {
            await nextTick()
            if ('fonts' in document) {
                let canceled = false
                ;(document as any).fonts.ready.then(() => {
                    if (canceled) return
                    measure(el)
                })
                cleanupFontsReady = () => { canceled = true }
            } else {
                measure(el)
            }
        }
        runInitial()

        elementResize = new ResizeObserver(() => scheduleMeasure(el))
        elementResize.observe(el)

        const parent = el.parentElement
        if (parent) {
            parentResize = new ResizeObserver(() => scheduleMeasure(el))
            parentResize.observe(parent)
        }

        const moTarget = parent ?? el
        mutationObserver = new MutationObserver(() => scheduleMeasure(el))
        mutationObserver.observe(moTarget, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['class', 'style']
        })
    }

    // Re-bind when the ref changes or becomes available
    watch(
        target,
        el => {
            if (!isClient) return
            if (el) {
                setupObservers(el)
            } else {
                disconnectAll()
                isTruncated.value = false
            }
        },
        { flush: 'post', immediate: true }
    )

    onMounted(() => {
        // If the element is already there, ensure we’re set
        if (isClient && target.value) {
            setupObservers(target.value)
        }
    })

    onBeforeUnmount(() => {
        disconnectAll()
    })

    return { isTruncated }
}
