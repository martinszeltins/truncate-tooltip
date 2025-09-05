```vue
<template>
    <div class="m-0 font-sans bg-gray-50 min-h-screen flex items-center justify-center">
        <!-- Card -->
        <div class="bg-white rounded-2xl p-8 shadow-xl w-3/4 text-center">
            <div class="flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap">
                <!-- Icon -->
                <span class="text-[1.8rem] shrink-0">📦</span>

                <!-- Title -->
                <h1
                    ref="titleEl"
                    class="text-2xl font-bold text-gray-900 truncate min-w-0 shrink"
                    v-tooltip="{ content: product.title, disabled: !isTruncated, delay: { show: 0 } }">
                    
                    {{ product.title }}
                </h1>

                <!-- Tags -->
                <div v-if="showTags" class="flex gap-1.5 shrink-0">
                    <span v-for="tag in product.tags" :key="tag" class="bg-sky-100 text-sky-700 text-xs px-2 py-1 rounded-full whitespace-nowrap">
                        {{ tag }}
                    </span>
                </div>
            </div>

            <!-- Description -->
            <p class="mt-4 text-gray-600 text-base">
                A simple, elegant product landing page example in Vue 3.
            </p>

            <!-- Show Tags -->
            <button @click="showTags = !showTags" class="mt-5 px-6 py-3 bg-blue-600 text-white rounded-lg text-base cursor-pointer transition-colors hover:bg-blue-700">
                Show Tags
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
    const product = ref({
        title: 'Schwalbe 2 x Reifen Drahtreifen MARATHON PLUS 28x1.50 Zoll 40-622',
        tags: ['New', 'Sale', 'Popular']
    })

    const titleEl = useTemplateRef('titleEl')
    const { isTruncated } = useTruncateObserver(titleEl)

    const showTags = ref(true)
</script>
```

```ts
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
```
