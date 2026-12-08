/** Defined colour contours give the original WebGL glass something to refract. */
export function Backdrop() {
  return <div aria-hidden className="world-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <div className="world-orb orb-peach"/><div className="world-orb orb-blue"/><div className="world-orb orb-mint"/>
  </div>
}
