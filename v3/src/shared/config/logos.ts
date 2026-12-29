import { images } from '@/shared/assets/images'

export interface SchoolLogo {
  name: string
  src: string
}

/**
 * The logos built into the site. The home page uses the admin portal's list when it has one
 * (GET /site/logos) and falls back to these; the portal can copy them in to start from.
 */
export const builtInLogos: SchoolLogo[] = [
  { name: 'NYU Stern', src: images.schoolLogos.nyu },
  { name: 'IU Kelley School of Business', src: images.schoolLogos.kelley },
  { name: 'University of Virginia', src: images.schoolLogos.uva },
  { name: 'University of Michigan', src: images.schoolLogos.umich },
  { name: 'Vanderbilt University', src: images.schoolLogos.vanderbilt },
  { name: 'University of Chicago', src: images.schoolLogos.uchicago },
  { name: 'UC Berkeley', src: images.schoolLogos.berkeley },
  { name: 'Purdue University', src: images.schoolLogos.purdue },
  { name: 'UMass Amherst', src: images.schoolLogos.umassAmherst },
]
