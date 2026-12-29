import { Image } from '../Image/Image'

export interface Logo {
  name: string
  src: string
}

export interface LogoWallProps {
  logos: Logo[]
}

/** Grid of school logos — 2 per row on phones and tablets, 5 on wide screens; logos grow slightly on hover. */
export function LogoWall({ logos }: LogoWallProps) {
  return (
    <ul className="grid grid-cols-2 items-center justify-items-center gap-10 md:grid-cols-5 md:gap-12">
      {logos.map((logo) => (
        <li key={logo.name} className="group flex h-24 w-full items-center justify-center md:h-30">
          <Image
            src={logo.src}
            alt={`${logo.name} logo`}
            fit="contain"
            className="max-h-[70px] w-auto max-w-[160px] transition-transform duration-300 group-hover:scale-110 md:max-h-[90px] md:max-w-[170px]"
          />
        </li>
      ))}
    </ul>
  )
}
