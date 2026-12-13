<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { RiGithubFill, RiChromeFill } from '@remixicon/vue'
import DownloadButton from './components/DownloadButton.vue'
import DownloadPage from './components/DownloadPage.vue'
import DownloadThanks from './components/DownloadThanks.vue'
import ChangelogPage from './components/ChangelogPage.vue'
import FeatureCard from './components/FeatureCard.vue'
import FeatureStrip from './components/FeatureStrip.vue'
import ExtensionGrid from './components/ExtensionGrid.vue'
import AgentSection from './components/AgentSection.vue'
import LoadingIntro from './components/LoadingIntro.vue'
import ScrollRevealText from './components/ScrollRevealText.vue'
import SiteNavbar from './components/SiteNavbar.vue'
import { useSmoothScroll } from './composables/useSmoothScroll'
import { useHomeReveals } from './composables/useHomeReveals'
import { useI18n } from './i18n'
import { repositoryUrl, type DownloadChannel } from './roveRepository'
import roveLogo from '../rove.svg'
import banner from './assets/optimized/banner.webp'
import bannerSmall from './assets/optimized/banner-720.webp'
import tabManagement from './assets/optimized/tab_management.webp'
import splitView from './assets/optimized/split.webp'
import peek from './assets/optimized/peek.webp'
import ctaBackground from './assets/optimized/cta_bg.webp'

type Page = 'home' | 'download' | 'thanks' | 'changelog'
const introComplete = ref(false)
const initialRoute = readRoute()
const page = ref(initialRoute.page)
const channel = ref<DownloadChannel>(initialRoute.channel ?? 'preview')
const autoDownload = ref(false)
const pageTitleIds = {
  home: 'hero-title',
  download: 'download-page-title',
  thanks: 'download-thanks-title',
  changelog: 'changelog-page-title',
}
const pageTransitioning = ref(false)
const baseHref = `${window.location.pathname}${window.location.search}`
const homeHref = ref(`${baseHref}${page.value === 'home' ? window.location.hash : ''}`)
let homeScrollY = 0
let navigateToFeatures = false
const smoothScrollEnabled = computed(() => introComplete.value && page.value === 'home' && !pageTransitioning.value)
const { messages } = useI18n()
useSmoothScroll(smoothScrollEnabled)
const homeMain = ref<HTMLElement>()
useHomeReveals(homeMain, smoothScrollEnabled)

function readRoute(): { page: Page; channel?: DownloadChannel } {
  switch (window.location.hash) {
    case '#download': return { page: 'download' }
    case '#download/preview': return { page: 'thanks', channel: 'preview' }
    case '#download/canary': return { page: 'thanks', channel: 'canary' }
    case '#changelog': return { page: 'changelog' }
    default: return { page: 'home' }
  }
}

watchEffect(() => {
  const meta = {
    home: messages.value.meta,
    download: messages.value.downloadPage.meta,
    thanks: messages.value.downloadThanks.meta,
    changelog: messages.value.changelogPage.meta,
  }[page.value]
  document.title = meta.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
})

function syncPage(event: Event) {
  const { page: nextPage, channel: nextChannel } = readRoute()
  if (nextChannel) {
    channel.value = nextChannel
    // Only an explicit confirmation can start a download, never history navigation.
    autoDownload.value = event.type === 'click' && page.value === 'download'
  }
  if (nextPage === 'home') homeHref.value = `${baseHref}${window.location.hash}`
  if (nextPage === page.value) return
  if (page.value === 'home') homeScrollY = window.scrollY
  pageTransitioning.value = true
  page.value = nextPage
}

function navigate(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const link = event.currentTarget as HTMLAnchorElement
  if (link.href === window.location.href) return
  navigateToFeatures = link.getAttribute('href') === '#features'
  window.history.pushState(null, '', link.href)
  syncPage(event)
}

function preparePage() {
  if (page.value === 'home' && navigateToFeatures) {
    document.getElementById('features')?.scrollIntoView({ behavior: 'instant' })
    return
  }
  window.scrollTo({ top: page.value === 'home' ? homeScrollY : 0, behavior: 'instant' })
}

function finishPage() {
  pageTransitioning.value = false
  const titleId = navigateToFeatures && page.value === 'home' ? 'features' : pageTitleIds[page.value]
  navigateToFeatures = false
  document.getElementById(titleId)?.focus({ preventScroll: true })
}

function focusPageTitle() {
  document.getElementById(pageTitleIds[page.value])?.focus()
}

onMounted(() => {
  window.addEventListener('popstate', syncPage)
  window.addEventListener('hashchange', syncPage)
})

onUnmounted(() => {
  window.removeEventListener('popstate', syncPage)
  window.removeEventListener('hashchange', syncPage)
})
const availableIntroPhotos = Object.values(import.meta.glob('./assets/optimized/intro/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})) as string[]
const introPhotos = page.value === 'changelog' || page.value === 'thanks' ? [] : availableIntroPhotos

const features = computed(() => [
  {
    image: tabManagement,
    ...messages.value.features.tabs,
  },
  {
    image: splitView,
    ...messages.value.features.split,
  },
  {
    image: peek,
    ...messages.value.features.peek,
  },
])
</script>

<template>
  <LoadingIntro :images="introPhotos" @complete="introComplete = true">
  <Transition name="page-fade" mode="out-in" @enter="preparePage" @after-enter="finishPage">
  <DownloadPage v-if="page === 'download'" key="download" v-model="channel" :repository-url="repositoryUrl" :home-href="homeHref" @navigate="navigate" />
  <div v-else-if="page === 'changelog' || page === 'thanks'" :key="page">
    <a class="skip-link" :href="`#${pageTitleIds[page]}`" @click.prevent="focusPageTitle">{{ messages.skipToContent }}</a>
    <SiteNavbar :repository-url="repositoryUrl" :enabled="false" :home-href="homeHref" :page="page" @navigate="navigate" />
    <DownloadThanks v-if="page === 'thanks'" :key="channel" :channel="channel" :auto-download="autoDownload" />
    <ChangelogPage v-else />
  </div>
  <div v-else id="home" key="home">
  <a class="skip-link" href="#meet-rove">{{ messages.skipToContent }}</a>
  <SiteNavbar :repository-url="repositoryUrl" :enabled="introComplete && !pageTransitioning" @navigate="navigate" />

  <main ref="homeMain" class="page-shell">
    <section class="hero" aria-labelledby="hero-title">
      <header class="hero-header">
        <div class="hero-copy">
          <h1 id="hero-title" tabindex="-1">
            <template v-for="(line, index) in messages.hero.title" :key="index">
              <br v-if="index" />{{ line }}
            </template>
          </h1>
          <p class="hero-description">{{ messages.hero.description }}</p>
        </div>

        <nav class="hero-actions" :aria-label="messages.hero.actionsLabel">
          <DownloadButton href="#download" @click="navigate" />
          <a class="button button-secondary" :href="repositoryUrl" target="_blank" rel="noopener noreferrer">
            <RiGithubFill aria-hidden="true" />
            <span>{{ messages.githubButton }}</span>
          </a>
        </nav>
      </header>

      <div class="hero-visual">
        <img
          :src="banner"
          :srcset="`${bannerSmall} 720w, ${banner} 1440w`"
          sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1199px) calc(100vw - 64px), (max-width: 1536px) calc(100vw - 96px), 1440px"
          class="browser-preview"
          :alt="messages.hero.imageAlt"
          width="1440"
          height="852"
          fetchpriority="high"
          decoding="async"
          data-preload
        />
      </div>
    </section>

    <section id="meet-rove" class="introduction" aria-labelledby="meet-title">
      <h2 id="meet-title" class="eyebrow">{{ messages.introduction.title }}</h2>
      <ScrollRevealText :lines="messages.introduction.lines" :line-separator="messages.introduction.lineSeparator" :enabled="introComplete" />
    </section>

    <FeatureStrip :enabled="introComplete" :aria-label="messages.featuresLabel">
      <FeatureCard v-for="feature in features" :key="feature.image" v-bind="feature" :enabled="introComplete" />
    </FeatureStrip>

    <ExtensionGrid>
      <div class="extensions-copy">
        <h2 id="extensions-title">{{ messages.extensions.title[0] }}<br />{{ messages.extensions.title[1] }}</h2>
        <p>{{ messages.extensions.description }}</p>
        <DownloadButton href="#download" @click="navigate" />
      </div>
    </ExtensionGrid>

    <AgentSection />

    <section class="performance" aria-labelledby="performance-title">
      <h2 id="performance-title">{{ messages.performance.title }}</h2>
      <p class="performance-description">{{ messages.performance.description }}</p>

      <div class="benchmark" role="img" :aria-label="messages.performance.benchmarkLabel">
        <div class="benchmark-row">
          <div class="browser-name">
            <span class="browser-icon"><img :src="roveLogo" alt="" width="44" height="44" /></span>
            <span>Rove</span>
          </div>
          <div class="benchmark-result">
            <span class="benchmark-bar benchmark-bar-rove"></span>
            <span class="benchmark-value benchmark-value-rove">19.9</span>
          </div>
        </div>
        <div class="benchmark-row">
          <div class="browser-name">
            <span class="browser-icon"><RiChromeFill aria-hidden="true" /></span>
            <span>Chrome</span>
          </div>
          <div class="benchmark-result">
            <span class="benchmark-bar benchmark-bar-chrome"></span>
            <span class="benchmark-value">23.0</span>
          </div>
        </div>
      </div>
    </section>

    <section class="download-banner" aria-labelledby="download-title">
      <img class="download-background" :src="introComplete ? ctaBackground : undefined" alt="" width="1440" height="517" loading="lazy" decoding="async" />
      <div class="download-copy">
        <h2 id="download-title">{{ messages.download.title }}</h2>
        <p>
          <template v-for="(line, index) in messages.download.description.split('\n')" :key="index">
            <br v-if="index" class="desktop-break" />{{ index ? ' ' : '' }}{{ line }}
          </template>
        </p>
        <DownloadButton href="#download" @click="navigate" />
      </div>
    </section>
  </main>
  </div>
  </Transition>
  </LoadingIntro>
</template>
