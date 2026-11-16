import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }
/** Every animation is wrapped in this query so visitors who ask for reduced motion get a still page. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
