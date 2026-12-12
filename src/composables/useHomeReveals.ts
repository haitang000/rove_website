import { watchPostEffect, type Ref } from 'vue'
import { gsap } from 'gsap'
import { loadScrollTrigger } from '../utils/scrollAnimations'

export function useHomeReveals(main: Ref<HTMLElement | undefined>, enabled: Ref<boolean>) {
  watchPostEffect(async (onCleanup) => {
    const root = main.value
    if (!root || !enabled.value) return

    const media = gsap.matchMedia()
    let disposed = false
    onCleanup(() => {
      disposed = true
      media.revert()
    })

    const ScrollTrigger = await loadScrollTrigger().catch(() => null)
    if (!ScrollTrigger || disposed) return

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scene = root.querySelector('.extension-scroll')
      scene?.classList.add('expanding')
      // Progress follows the scroll position, even when the user stops mid-reveal.
      const progress = (trigger: Element) => ({
        trigger,
        start: 'clamp(top 78%)',
        end: 'clamp(top 56%)',
        scrub: .25,
      })

      const copy = [
        '.eyebrow', '.extensions-copy h2', '.extensions-copy p',
        '.agents .beta', '.agents h2', '.agents p', '.performance h2',
        '.performance-description', '.download-copy h2', '.download-copy p',
      ]
      root.querySelectorAll(copy.join(',')).forEach(element => {
        gsap.from(element, {
          opacity: 0, y: 32, ease: 'power1.out',
          scrollTrigger: progress(element),
        })
      })

      const grid = scene?.querySelector('.extension-grid')
      const stage = scene?.querySelector<HTMLElement>('.extension-stage')
      if (scene && grid && stage) {
        const pinOffset = () => Math.max(0, stage.offsetHeight - window.innerHeight)
        gsap.from(grid.querySelectorAll('.extension-tile:not(.outer)'), {
          opacity: 0,
          scale: .72,
          duration: .55,
          ease: 'power2.out',
          stagger: { grid: [4, 4], from: 'center', amount: .65 },
          scrollTrigger: {
            trigger: grid,
            start: 'clamp(center 95%)',
            endTrigger: scene,
            end: () => 'top -=' + (pinOffset() + window.innerHeight * .08),
            scrub: .25,
          },
        })

        const expansion = gsap.timeline({
          scrollTrigger: {
            trigger: scene, start: () => 'top -=' + pinOffset(), end: 'bottom bottom', scrub: true,
          },
        })
        expansion.to(scene.querySelector('.extensions-copy'), {
          autoAlpha: 0, y: -32, duration: .16, ease: 'power1.inOut',
        }, .12)
        expansion.fromTo(grid, { '--spread': 0 }, {
          '--spread': 1, duration: .74, ease: 'none',
        }, .2)
        expansion.to({}, { duration: .06 })
        gsap.fromTo(stage, { '--fade': 0 }, {
          '--fade': 1, ease: 'none',
          scrollTrigger: { trigger: scene, start: 'bottom bottom', end: 'bottom 80%', scrub: true },
        })
      }

      const chart = root.querySelector('.benchmark')
      if (chart) {
        gsap.fromTo(chart.querySelectorAll('.benchmark-bar'), { '--progress': 0 }, {
          '--progress': 1, stagger: .12, ease: 'power1.out',
          scrollTrigger: progress(chart),
        })
      }

      // The sticky cards share a vertical position. Check horizontal clipping too.
      const cards = new Map<Element, gsap.core.Tween>()
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const tween = cards.get(entry.target)
          if (entry.intersectionRatio >= .35) tween?.play()
          else if (!entry.isIntersecting) tween?.pause(0)
        }
      }, { threshold: [0, .35] })

      root.querySelectorAll('.feature-copy').forEach(copy => {
        cards.set(copy, gsap.from(copy.children, {
          paused: true, opacity: 0, y: 24, duration: .7, stagger: .1, ease: 'power3.out',
        }))
        observer.observe(copy)
      })
      return () => {
        observer.disconnect()
        scene?.classList.remove('expanding')
      }
    })
  })
}
