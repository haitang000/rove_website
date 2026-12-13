<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RiStarFill } from '@remixicon/vue'
import { useI18n } from '../i18n'
import { downloads, fetchPreviewDownloads, repositoryUrl, type DownloadChannel } from '../roveRepository'

const props = defineProps<{ channel: DownloadChannel; autoDownload: boolean }>()
const { messages } = useI18n()
const copy = computed(() => messages.value.downloadThanks)
const links = ref(downloads[props.channel])
const automaticUrl = ref<string>()
const controller = new AbortController()

function stopPendingDownload() {
  controller.abort()
}

onMounted(async () => {
  if (props.channel === 'preview') {
    const latest = await fetchPreviewDownloads(controller.signal).catch(() => downloads.preview)
    if (controller.signal.aborted) return
    links.value = latest
  }
  if (props.autoDownload) automaticUrl.value = links.value.windows
})
onBeforeUnmount(stopPendingDownload)
</script>

<template>
  <main class="download-thanks" aria-labelledby="download-thanks-title">
    <h1 id="download-thanks-title" tabindex="-1">{{ copy.title }}</h1>
    <p class="download-status">
      <template v-if="autoDownload">{{ copy.automatic }}</template>
      <a :href="links.windows" download @click="stopPendingDownload">{{ autoDownload ? copy.retry : copy.manual }}</a>
    </p>
    <!-- Keep the thank-you page open even if the download host returns an error page. -->
    <iframe v-if="automaticUrl" hidden :src="automaticUrl" title="Rove" />

    <div class="thanks-actions">
      <a class="button button-primary" :href="repositoryUrl" target="_blank" rel="noopener noreferrer">
        <RiStarFill aria-hidden="true" />
        {{ copy.star }}
      </a>
      <a class="button button-secondary" :href="links.linux" download @click="stopPendingDownload">
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M10.8 10.2C11.1 6 9.9 1 15.7 1c5.5 0 5 5.4 5.6 9.2.5 3.2 5.6 7.2 5.6 12.1 0 5.5-4.7 8.2-10.9 8.2S5 27.8 5 22.4c0-4.8 5.5-9.3 5.8-12.2Z" />
          <path fill="#eee" d="M12.6 11.2h6.2c.7 5.1 5.2 6 4.4 12.5-.4 3.2-3.3 5.2-7.2 5.2s-7-2.6-7-6c0-4.5 3-7 3.6-11.7Z" />
          <ellipse cx="13.6" cy="7.8" rx="1.6" ry="2.3" fill="#eee" />
          <ellipse cx="17.8" cy="7.8" rx="1.9" ry="2.3" fill="#eee" />
          <path d="M13.3 9V7h1.3v2zm3.5 0V7h1.5v2z" />
          <g fill="#eee" stroke="currentColor" stroke-width=".9" stroke-linejoin="round">
            <path d="M11.6 10.4q3.8-4 8.2 0-4.6 4.7-8.2 0Z" />
            <path d="M8 21q-1-1-2.5 1.5L3 23.6l-.3 3.7Q2 29 5 29l5 1.5q4 .7 2-3Z" />
            <path d="M22 22q2 2.2 4.6-.7l1.6 3.3 1.4 2.4-5.8 3.5q-4.8 1.4-3.5-3Z" />
          </g>
        </svg>
        {{ copy.linux }}
      </a>
    </div>

    <section class="download-questions" aria-labelledby="download-faq">
      <h2 id="download-faq" tabindex="-1">{{ copy.faqTitle }}</h2>
      <details v-for="(item, index) in copy.questions" :key="index">
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
    </section>
  </main>
</template>

<style scoped>
.download-thanks {
  width: min(1080px, calc(100% - 96px));
  margin-inline: auto;
  padding-block: clamp(80px, 8.5vw, 164px) clamp(96px, 8vw, 156px);
  text-align: center;
}
h1, h2 { font-size: clamp(40px, 3.75vw, 72px); font-weight: 300; line-height: 1.2; text-wrap: balance; }
h1:focus, h2:focus { outline: none; }
.download-status { color: #797c81; font-size: clamp(20px, 1.67vw, 32px); line-height: 1.4; text-wrap: balance; }
.download-status a { text-underline-offset: .13em; text-decoration-thickness: 1px; }
.download-status a:hover { color: #22262f; }
.thanks-actions { display: flex; justify-content: center; gap: 16px; margin-top: clamp(36px, 3vw, 58px); }
.thanks-actions .button {
  justify-content: center;
  min-height: 2.84em;
  padding: .55em .9em;
  gap: .45em;
  font-size: clamp(18px, 1.25vw, 24px);
}
.thanks-actions .button:active { transform: scale(.98); }
.thanks-actions svg { width: 1.25em; height: 1.25em; }
.button-primary svg { color: #ffdb12; }
.download-questions { max-width: clamp(720px, 56.25vw, 1080px); margin: clamp(124px, 13vw, 250px) auto 0; text-align: left; }
h2 { scroll-margin-top: 144px; margin-bottom: clamp(20px, 1.5vw, 30px); text-align: center; }
details { font-size: clamp(22px, 1.67vw, 32px); font-weight: 300; border-bottom: 1px solid #777; }
summary {
  display: flex;
  align-items: center;
  gap: .7em;
  padding: .4em .375em;
  min-height: 2.25em;
  line-height: 1.4;
  list-style: none;
  cursor: pointer;
}
summary::-webkit-details-marker { display: none; }
summary:focus-visible { outline: 3px solid #6955f6; outline-offset: 2px; }
summary::before {
  content: '';
  flex: 0 0 .8em;
  height: .8em;
  background: linear-gradient(currentColor 0 0) center / 100% 1px no-repeat,
              linear-gradient(currentColor 0 0) center / 1px 100% no-repeat;
}
details[open] summary::before { background-size: 100% 1px, 0 0; }
details p { padding: 0 .5em 1em 2.5em; font-size: .75em; color: #555961; line-height: 1.6; }
@media (max-width: 700px) {
  .download-thanks { width: calc(100% - 40px); padding-block: 64px 80px; }
  h1, h2 { font-size: clamp(32px, 8.6vw, 44px); }
  .download-status { margin-top: 12px; font-size: 18px; }
  .thanks-actions { gap: 12px; margin-top: 32px; }
  .thanks-actions .button { font-size: 16px; min-height: 50px; }
  .download-questions { margin-top: 96px; }
  h2 { scroll-margin-top: 170px; }
  details { font-size: 20px; }
  summary { min-height: 60px; }
  details p { font-size: 16px; padding-left: 2.35em; }
}
@media (max-width: 460px) {
  .thanks-actions { flex-direction: column; max-width: 280px; margin-inline: auto; }
}
</style>
