<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { gsap } from 'gsap'
import { loadScrollTrigger } from '../utils/scrollAnimations'

const props = defineProps<{ enabled: boolean }>()
const section = ref<HTMLElement>()
const viewport = ref<HTMLElement>()
const track = ref<HTMLElement>()

watchEffect(async (onCleanup) => {
  const root = section.value
  const frame = viewport.value
  const row = track.value
  if (!props.enabled || !root || !frame || !row) return

  let disposed = false
  const media = gsap.matchMedia()
  onCleanup(() => {
    disposed = true
    media.revert()
  })

  // Keep native horizontal scrolling if the optional animation chunk fails.
  const ScrollTrigger = await loadScrollTrigger().catch(() => null)
  if (!ScrollTrigger || disposed) return

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const header = document.querySelector<HTMLElement>('.site-header')
    const distance = () => Math.max(0, row.scrollWidth - frame.clientWidth)
    const measure = () => {
      const nav = header?.offsetHeight ?? 0
      const top = Math.max(nav + 12, (window.innerHeight + nav - frame.offsetHeight) / 2)
      root.style.setProperty('--pin-top', top + 'px')
      root.style.setProperty('--travel', distance() + 'px')
    }

    frame.scrollLeft = 0
    root.classList.add('pinned')
    measure()
    gsap.fromTo(frame, { '--offset': '0px' }, {
      '--offset': () => distance() + 'px',
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: () => 'top ' + getComputedStyle(frame).top,
        end: () => '+=' + distance(),
        scrub: true,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
      },
    })

    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(frame)
    if (header) observer.observe(header)
    return () => {
      observer.disconnect()
      root.classList.remove('pinned')
      root.style.removeProperty('--travel')
      root.style.removeProperty('--pin-top')
    }
  })
})
</script>

<template>
  <section id="features" ref="section" class="features" tabindex="-1">
    <div ref="viewport" class="feature-viewport">
      <div ref="track" class="feature-track"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.features { scroll-margin-top: var(--pin-top, 160px); }
.feature-viewport { overflow-x: auto; }
.feature-track { display: flex; gap: 16px; }
.pinned .feature-viewport {
  position: sticky;
  top: var(--pin-top);
  overflow: clip;
  --feather: min(6%, 80px);
  --left-fade: min(var(--feather), var(--offset, 0px));
  --right-fade: min(var(--feather), var(--travel) - var(--offset, 0px));
  mask-image: linear-gradient(to right,
    transparent, black var(--left-fade),
    black calc(100% - var(--right-fade)), transparent);
}
.pinned .feature-track {
  transform: translate3d(calc(-1 * var(--offset, 0px)), 0, 0);
}
/* Reserve exactly one vertical pixel per pixel of horizontal travel. */
.pinned::after { content: ''; display: block; height: var(--travel); }
</style>
