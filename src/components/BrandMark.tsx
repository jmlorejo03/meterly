export function BrandMark({ className = '' }: { className?: string }) {
  return <>
    <img className={`${className} brand-mark-light`} src="/meterly-symbol-light.png" alt="" aria-hidden="true" />
    <img className={`${className} brand-mark-dark`} src="/meterly-symbol-dark.png" alt="" aria-hidden="true" />
  </>
}
