<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { gsap } from 'gsap'
import { RiCheckLine, RiClaudeFill, RiOpenaiFill } from '@remixicon/vue'
import { useI18n } from '../i18n'
import hermes from '../assets/hermes.png'
import rove from '../../rove.svg'

const { messages } = useI18n()
const diagram = ref<HTMLElement>()
const routes = [
  { path: 'M62 124V232Q62 294 124 294H218', color: '#007aff' },
  { path: 'M300 124V215', color: '#df7754' },
  { path: 'M538 124V232Q538 294 476 294H382', color: '#875ce5' },
]
const media = gsap.matchMedia()

onMounted(() => {
  const root = diagram.value!
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const cycle = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1 })
    const tiles = root.querySelectorAll('.tile')
    const hub = root.querySelector('.rove img')!

    function pulse(target: Element, time: number) {
      cycle.to(target, { scale: 1.075, duration: .2, ease: 'power2.out' }, time)
        .to(target, { scale: 1, duration: .48, ease: 'power2.inOut' }, time + .2)
    }

    pulse(hub, 0)
    root.querySelectorAll('.packet').forEach((packet, index) => {
      const dots = packet.querySelectorAll('path')
      // The paths run from the agents to Rove. Send in reverse, then reply.
      const send = .16 + index * .12
      const reply = 2.32 + index * .18
      function transmit(start: number, from: number, to: number, color: string) {
        cycle.set(packet, { stroke: color }, start)
          .fromTo(dots, { strokeDashoffset: from }, {
            strokeDashoffset: to, duration: 1.34, stagger: .06,
            ease: 'sine.inOut', immediateRender: false, autoRound: false,
          }, start)
          .to(packet, { opacity: 1, duration: .16 }, start)
          .to(packet, { opacity: 0, duration: .18 }, start + 1.28)
      }
      transmit(send, -100, 0, '#5367eb')
      pulse(tiles[index], send + 1.27)
      transmit(reply, 0, -100, routes[index].color)
    })
    pulse(hub, 3.83)

    const observer = new IntersectionObserver(([entry]) => {
      cycle.paused(!entry.isIntersecting)
    })
    observer.observe(root)
    return () => observer.disconnect()
  })
})

onUnmounted(() => media.revert())
</script>

<template>
  <section class="agents" aria-labelledby="agents-title">
    <span class="beta">Beta</span>
    <h2 id="agents-title">{{ messages.agents.title[0] }}<br />{{ messages.agents.title[1] }}</h2>
    <p>{{ messages.agents.description }}</p>

    <div ref="diagram" class="diagram" role="img" :aria-label="messages.agents.diagram">
      <svg class="connections" viewBox="0 0 600 380" fill="none" aria-hidden="true">
        <g v-for="route in routes" :key="route.path">
          <path :d="route.path" stroke="#bdc0c5" stroke-width="2.6" stroke-dasharray="5 6" />
          <g class="packet" opacity="0" stroke-linecap="round" stroke-dasharray="0 110">
            <path :d="route.path" pathLength="100" stroke-width="12" />
            <path :d="route.path" pathLength="100" stroke-width="8" opacity=".55" />
            <path :d="route.path" pathLength="100" stroke-width="5" opacity=".25" />
          </g>
        </g>
      </svg>
      <div class="tile"><RiOpenaiFill /></div>
      <div class="tile claude"><RiClaudeFill /></div>
      <div class="tile"><img :src="hermes" alt="" loading="lazy" /></div>
      <span class="connected"><RiCheckLine /></span>
      <span class="soon">{{ messages.agents.comingSoon }}</span>
      <div class="tile rove"><img :src="rove" alt="" /></div>
    </div>
  </section>
</template>

<style scoped>
.agents {
  text-align: center;
  margin-block: clamp(96px, 17.5vw, 270px) clamp(120px, 31vw, 480px);
  font-size: clamp(18px, 2vw, 32px);
}
.beta {
  display: inline-block;
  padding: .15em .32em;
  color: #003693;
  background: #a9d2ff;
  font-size: .94em;
  line-height: 1.25;
}
h2 {
  font-size: clamp(34px, 4vw, 62px);
  line-height: 1.02;
  font-weight: 400;
}
h2:lang(zh) { line-height: 1.2; margin-top: .12em; }
p {
  margin: .6em auto 0;
  max-width: 24em;
  line-height: 1.28;
  font-weight: 300;
  color: #737780;
}
p:lang(zh) { line-height: 1.5; }
.diagram {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: min(100%, clamp(480px, 55vw, 860px));
  aspect-ratio: 600 / 380;
  margin: clamp(44px, 6.5vw, 104px) auto 0;
  font-size: clamp(12px, 1.87vw, 30px);
}
.connections { position: absolute; inset: 0; width: 100%; pointer-events: none; }
.packet { filter: drop-shadow(0 0 4px #5762b833); }
.tile {
  position: relative;
  display: grid;
  place-items: center;
  width: 20.67%;
  aspect-ratio: 1;
  border: 1px solid #eee;
  border-radius: 18%;
  color: #000;
  background: white;
  box-shadow: 0 .2em 1.4em #0000001c;
}
.tile svg { width: 65%; height: auto; }
.tile img { width: 50%; }
.claude { color: #df7754; }
.rove {
  position: absolute;
  width: 27.5%;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 21%;
  box-shadow: 0 .2em 1.4em #0003;
}
.connected, .soon {
  position: absolute;
  transform: translateX(-50%);
  color: white;
  border-radius: 99px;
}
.connected {
  left: 10.33%;
  top: 41.5%;
  width: 4.6%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  background: #007aff;
}
.connected svg { width: 55%; height: auto; }
.soon {
  left: 50%;
  top: 32.63%;
  transform: translate(-50%, -50%);
  padding: .2em .85em;
  background: #df7754;
  font-weight: 300;
  line-height: 1.3;
  white-space: nowrap;
}
</style>
