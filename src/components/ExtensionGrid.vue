<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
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
import react from '../assets/extensions/react.png'
import momentum from '../assets/extensions/momentum.png'
import metaMask from '../assets/extensions/metamask.png'
import stylus from '../assets/extensions/stylus.png'
import oneTab from '../assets/extensions/onetab.png'
import sponsorBlock from '../assets/extensions/sponsorblock.png'
import vimium from '../assets/extensions/vimium.png'
import wappalyzer from '../assets/extensions/wappalyzer.png'

const grid = ref<HTMLElement>()
const icons = ref([
  shazam, translate, onePassword, immersiveTranslate,
  grammarly, notion, honey, bitwarden,
  todoist, loom, adguard, darkReader,
  deepL, keep, pinterest, evernote,
])
const reserve = [react, momentum, metaMask, stylus, oneTab, sponsorBlock, vimium, wappalyzer]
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
  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    syncRotation()
  })
  observer.observe(grid.value!)
  document.addEventListener('visibilitychange', syncRotation)
  reducedMotion.addEventListener('change', syncRotation)
})

onUnmounted(() => {
  window.clearInterval(timer)
  observer.disconnect()
  document.removeEventListener('visibilitychange', syncRotation)
  reducedMotion.removeEventListener('change', syncRotation)
})
</script>

<template>
  <div ref="grid" class="extension-grid" aria-hidden="true">
    <div v-for="(icon, index) in icons" :key="index" class="extension-tile">
      <Transition name="icon">
        <img :key="icon" :src="icon" alt="" width="128" height="128" loading="lazy" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.extension-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3%;
  width: clamp(240px, 30.5%, 440px);
  aspect-ratio: 1;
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
  .extension-grid { width: min(100%, 340px); }
}
</style>
