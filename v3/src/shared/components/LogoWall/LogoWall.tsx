import { Image } from '../Image/Image'

export interface Logo {
  name: string
  src: string
}

export interface LogoWallProps {
  logos: Logo[]
}

/**
 * Wall of school logos — 2 per row on phones, 3 on tablets, 5 on wide screens. A short last row is
 * centred rather than left-aligned, so any number of logos looks balanced. Logos grow slightly on hover.
 */
export function LogoWall({ logos }: LogoWallProps) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-[2.5rem] gap-y-[2rem] md:gap-x-[3rem] md:gap-y-[2.5rem]">
      {logos.map((logo) => (
        <li key={logo.name} className="group flex h-24 min-w-0 basis-[calc((100%-2.5rem)/2)] items-center justify-center sm:basis-[calc((100%-5rem)/3)] md:h-30 md:basis-[calc((100%-12rem)/5)]">
          <Image
            src={logo.src}
            alt={`${logo.name} logo`}
            fit="contain"
            className="max-h-[70px] w-auto max-w-[min(160px,100%)] transition-transform duration-300 group-hover:scale-110 md:max-h-[90px] md:max-w-[170px]"
          />
        </li>
      ))}
    </ul>
  )
}
