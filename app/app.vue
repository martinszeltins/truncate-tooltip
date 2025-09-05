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
