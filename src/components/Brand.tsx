import { BrandMark } from './BrandMark'

export function Brand({ href, className = '' }: { href: string; className?: string }) {
  return <a className={`brand ${className}`} href={href} aria-label="Meterly home">
    <BrandMark className="brand-mark" />
    <span>meterly</span>
  </a>
}
