import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Observer } from 'gsap/Observer'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, Observer, useGSAP)

export { gsap, ScrollTrigger, Observer, useGSAP }
/** Every animation is wrapped in this query so visitors who ask for reduced motion get a still page. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
