import type { ScrollTrigger } from 'gsap/ScrollTrigger'

/** Registers only Home-owned scenes so route cleanup cannot affect other features. */
export function createHomeScenes(plugin: typeof ScrollTrigger) {
  const owned: ScrollTrigger[] = []
  return {
    update: () => plugin.update(),
    register(name: string, vars: ScrollTrigger.StaticVars) {
      const scene = plugin.create({ ...vars, id: `home:${name}` })
      owned.push(scene)
      return scene
    },
    dispose() {
      for (const scene of owned.splice(0)) scene.kill()
    },
  }
}
