import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useI18n } from '@/shared'
import { homeContentByLocale, motionViewport, sectionReveal, stagger } from '../../model'

const subtitleFadeIn = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { delay: 0.2, duration: 0.32, ease: 'easeOut' as const },
  },
}

export function HeroSection() {
  const { locale } = useI18n()
  const content = homeContentByLocale[locale]
  const [headline, stack] = content.hero.title.split(' · ', 2)
  const [typedName, setTypedName] = useState('')

  useEffect(() => {
    const fullName = content.hero.typewriterName.trim()
    const resetFrame = window.requestAnimationFrame(() => {
      setTypedName('')
    })

    if (!fullName) {
      return () => {
        window.cancelAnimationFrame(resetFrame)
      }
    }

    let phase: 'deleting' | 'holding' | 'typing' = 'typing'
    let currentIndex = 0
    let timeoutId: number | undefined
    let isCancelled = false

    const START_DELAY_MS = 120
    const TYPING_DELAY_MS = 52
    const HOLD_DELAY_MS = 760
    const DELETING_DELAY_MS = 30
    const RESTART_DELAY_MS = 170

    const tick = () => {
      if (isCancelled) return

      if (phase === 'typing') {
        currentIndex = Math.min(fullName.length, currentIndex + 1)
        setTypedName(fullName.slice(0, currentIndex))

        if (currentIndex === fullName.length) {
          phase = 'holding'
          timeoutId = window.setTimeout(tick, HOLD_DELAY_MS)
          return
        }

        timeoutId = window.setTimeout(tick, TYPING_DELAY_MS)
        return
      }

      if (phase === 'holding') {
        phase = 'deleting'
      }

      currentIndex = Math.max(0, currentIndex - 1)
      setTypedName(fullName.slice(0, currentIndex))

      if (currentIndex === 0) {
        phase = 'typing'
        timeoutId = window.setTimeout(tick, RESTART_DELAY_MS)
        return
      }

      timeoutId = window.setTimeout(tick, DELETING_DELAY_MS)
    }

    timeoutId = window.setTimeout(tick, START_DELAY_MS)

    return () => {
      isCancelled = true
      window.cancelAnimationFrame(resetFrame)
      if (timeoutId) window.clearTimeout(timeoutId)
    }
  }, [content.hero.typewriterName])

  return (
    <motion.section
      id="home"
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport.standard}
      className="space-y-10"
    >
      <div className="grid items-center gap-8 md:min-h-[58vh] md:grid-cols-12 md:gap-12">
        <motion.div variants={sectionReveal} className="md:col-span-7">
          <motion.h1
            variants={subtitleFadeIn}
            className="mt-4 max-w-2xl text-balance text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[1.02] text-(--text-main)"
          >
            {headline}
          </motion.h1>
          {stack && (
            <motion.p
              variants={subtitleFadeIn}
              className="mt-4 max-w-full text-sm font-semibold leading-relaxed tracking-wide text-(--text-soft) sm:text-base"
            >
              {stack}
            </motion.p>
          )}
          <motion.p
            variants={subtitleFadeIn}
            className="mt-4 max-w-2xl text-lg leading-relaxed text-(--text-soft)"
          >
            {content.hero.subtitle}
          </motion.p>
        </motion.div>

        <motion.div variants={sectionReveal} className="mx-auto w-full max-w-72 space-y-3 md:col-span-5 md:max-w-80">
          <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-[1.6rem] border border-(--border-soft) bg-(--surface-1) shadow-lg">
            <picture className="h-full w-full">
              <img
                src="/profile-photo-640.webp"
                alt={content.hero.avatarLabel}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                width={640}
                height={640}
                sizes="(min-width: 768px) 320px, 288px"
                className="block h-full w-full object-cover object-center"
              />
            </picture>
          </div>
          <div className="min-h-6 px-1 text-center">
            <p className="text-sm font-semibold text-(--text-main)">
              {typedName}
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
                className="ml-1 inline-block text-(--brand-ink)"
              >
                |
              </motion.span>
            </p>
          </div>
        </motion.div>
      </div>
    </motion.section>
  )
}
