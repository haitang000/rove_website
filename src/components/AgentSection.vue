<script setup lang="ts">
import { RiCheckLine, RiClaudeFill, RiOpenaiFill } from '@remixicon/vue'
import { useI18n } from '../i18n'
import hermes from '../assets/hermes.png'
import rove from '../../rove.svg'

const { messages } = useI18n()
</script>

<template>
  <section class="agents" aria-labelledby="agents-title">
    <span class="beta">Beta</span>
    <h2 id="agents-title">{{ messages.agents.title[0] }}<br />{{ messages.agents.title[1] }}</h2>
    <p>{{ messages.agents.description }}</p>

    <div class="diagram" role="img" :aria-label="messages.agents.diagram">
      <svg class="connections" viewBox="0 0 600 380" fill="none" aria-hidden="true">
        <path d="M62 132V232Q62 294 124 294H200 M300 132V212 M538 132V232Q538 294 476 294H400"
          stroke="#bdc0c5" stroke-width="2.6" stroke-dasharray="5 6" />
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
.connections { position: absolute; inset: 0; width: 100%; }
.tile {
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
  top: 36%;
  padding: .2em .85em;
  background: #df7754;
  font-weight: 300;
  line-height: 1.3;
  white-space: nowrap;
}
</style>
