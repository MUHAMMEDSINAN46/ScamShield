import { useEffect, useRef, useState } from 'react'

const HIDDEN_CLASSES = {
  up: 'opacity-0 translate-y-7',
  left: 'opacity-0 -translate-x-6',
  right: 'opacity-0 translate-x-6',
  scale: 'opacity-0 scale-95',
}

export default function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (isVisible) return
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [isVisible])

  const hiddenClass = HIDDEN_CLASSES[direction] || HIDDEN_CLASSES.up

  return (
    <div
      ref={ref}
      style={{ transitionDelay: isVisible ? `${delay}ms` : '0ms' }}
      className={`transition-[opacity,transform] duration-500 ease-out will-change-[opacity,transform] ${
        isVisible ? 'opacity-100 translate-y-0 translate-x-0 scale-100' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  )
}
