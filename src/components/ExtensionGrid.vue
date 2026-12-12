<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import shazam from '../assets/extensions/shazam.jpg'
import translate from '../assets/extensions/google-translate.png'
import onePassword from '../assets/extensions/1password.png'
import immersiveTranslate from '../assets/extensions/immersive-translate.png'
import grammarly from '../assets/extensions/grammarly.png'
import notion from '../assets/extensions/notion.png'
import honey from '../assets/extensions/honey.png'
import bitwarden from '../assets/extensions/bitwarden.png'
import todoist from '../assets/extensions/todoist.png'
import loom from '../assets/extensions/loom.png'
import adguard from '../assets/extensions/adguard.png'
import darkReader from '../assets/extensions/dark-reader.png'
import deepL from '../assets/extensions/deepl.png'
import keep from '../assets/extensions/keep.png'
import pinterest from '../assets/extensions/pinterest.png'
import evernote from '../assets/extensions/evernote.png'

const grid = ref<HTMLElement>()
const icons = ref([
  shazam, translate, onePassword, immersiveTranslate,
  grammarly, notion, honey, bitwarden,
  todoist, loom, adguard, darkReader,
  deepL, keep, pinterest, evernote,
])
const catalog = Object.values(import.meta.glob<string>('../assets/extensions/*.{png,jpg}', {
  eager: true, import: 'default', query: '?url',
}))
const reserve = catalog.filter(icon => !icons.value.includes(icon))
const stage = ref<HTMLElement>()
const outerTiles = shallowRef<{ x: number; y: number; icon: string; delay: number }[]>([])
let resize: ResizeObserver

function layoutTiles() {
  const frame = stage.value!
  const origin = grid.value!
  frame.style.setProperty('--screen', document.body.clientWidth + 'px')
  const bounds = frame.getBoundingClientRect()
  frame.style.setProperty('--pin-top', Math.min(0, window.innerHeight - bounds.height) + 'px')
  const box = origin.getBoundingClientRect()
  // Four equal columns separated by three 3% gaps.
  const pitch = box.width * 1.03 / 4
  if (pitch <= 0) return

  const tiles = []
  const occupied = new Map<string, string>()
  icons.value.forEach((icon, i) => occupied.set([i % 4, Math.floor(i / 4)].join(), icon))
  let farthest = 0
  for (let y = Math.floor((bounds.top - box.top) / pitch); y < (bounds.bottom - box.top) / pitch; y++) {
    for (let x = Math.floor((bounds.left - box.left) / pitch); x < (bounds.right - box.left) / pitch; x++) {
      if (x >= 0 && x < 4 && y >= 0 && y < 4) continue
      const nearby = new Set<string | undefined>()
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) nearby.add(occupied.get([x + dx, y + dy].join()))
      }
      const choices = catalog.filter(icon => !nearby.has(icon))
      const icon = choices[Math.abs((x * 73856093) ^ (y * 19349663)) % choices.length]
      occupied.set([x, y].join(), icon)
      const delay = Math.hypot(x - 1.5, y - 1.5) - 2.5
      farthest = Math.max(farthest, delay)
      tiles.push({ x: x * pitch, y: y * pitch, icon, delay })
    }
  }
  for (const tile of tiles) tile.delay = tile.delay / Math.max(1, farthest) * .76
  outerTiles.value = tiles
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let inView = false
let timer: number | undefined
let observer: IntersectionObserver
let slot = 9

function rotateIcon() {
  const next = Math.floor(Math.random() * reserve.length)
  const previous = icons.value[slot]
  icons.value[slot] = reserve[next]
  reserve[next] = previous
  // A stride coprime to 16 visits every tile before repeating.
  slot = (slot + 7) % icons.value.length
}

function syncRotation() {
  window.clearInterval(timer)
  if (inView && !document.hidden && !reducedMotion.matches) {
    timer = window.setInterval(rotateIcon, 1800)
  }
}

onMounted(() => {
  resize = new ResizeObserver(layoutTiles)
  resize.observe(document.body)
  resize.observe(grid.value!)
  resize.observe(stage.value!)
  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    syncRotation()
  })
  observer.observe(grid.value!)
  document.addEventListener('visibilitychange', syncRotation)
  reducedMotion.addEventListener('change', syncRotation)
})

onUnmounted(() => {
  resize.disconnect()
  window.clearInterval(timer)
  observer.disconnect()
  document.removeEventListener('visibilitychange', syncRotation)
  reducedMotion.removeEventListener('change', syncRotation)
})
</script>

<template>
  <section class="extension-scroll" aria-labelledby="extensions-title">
    <div ref="stage" class="extension-stage">
      <div class="extensions">
        <slot />
        <div ref="grid" class="extension-grid" aria-hidden="true">
          <div v-for="(icon, index) in icons" :key="index" class="extension-tile">
            <Transition name="icon">
              <img :key="icon" :src="icon" alt="" width="128" height="128" loading="lazy" />
            </Transition>
          </div>
          <div v-for="(tile, index) in outerTiles" :key="'outer-' + index" class="extension-tile outer"
            :style="{ left: tile.x + 'px', top: tile.y + 'px', '--delay': tile.delay }">
            <img :src="tile.icon" alt="" width="128" height="128" loading="lazy" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.extension-scroll { margin-top: clamp(72px, 10vw, 144px); }
.extension-scroll.expanding { margin-top: 0; }
.expanding::after { content: ''; display: block; height: 145svh; }
.extension-stage {
  --bleed: calc((var(--screen, 100%) - 100%) / 2);
  margin-inline: calc(-1 * var(--bleed));
  padding-inline: var(--bleed);
  padding-block: 20px;
  overflow: clip;
}
.expanding .extension-stage {
  position: sticky;
  top: var(--pin-top, 0px);
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  padding-block: 120px 20px;
}
.expanding .extension-stage::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: calc(clamp(100px, 22svh, 260px) * var(--fade, 0));
  background: linear-gradient(transparent, #ffffff29 25%, #ffffff80 50%, #ffffffdb 75%, white);
  pointer-events: none;
}
.extension-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3%;
  width: clamp(240px, 30.5%, 440px);
  aspect-ratio: 1;
}
.outer {
  position: absolute;
  width: 22.75%;
  aspect-ratio: 1;
  pointer-events: none;
  --reveal: clamp(0, (var(--spread, 0) - var(--delay)) / .24, 1);
  opacity: var(--reveal);
  transform: scale(calc(.55 + .45 * var(--reveal)));
}
.extension-tile {
  display: grid;
  place-items: center;
  border: 1px solid #e8e8e8;
  border-radius: 24%;
  box-shadow: 0 4px 10px #0000000d;
}
.extension-tile img {
  grid-area: 1 / 1;
  width: 72%;
  height: auto;
  border-radius: 16%;
}
.icon-enter-active, .icon-leave-active {
  transition: opacity 300ms ease, transform 400ms cubic-bezier(.2, .7, .3, 1);
}
.icon-enter-from, .icon-leave-to { opacity: 0; transform: scale(.75); }

@media (max-width: 700px) {
  .expanding .extension-stage { padding-top: 144px; }
  .extension-grid { width: min(100%, 340px); }
}
@media (max-width: 700px) and (max-height: 760px) {
  .expanding .extension-grid { width: min(100%, 40svh); }
}
</style>
