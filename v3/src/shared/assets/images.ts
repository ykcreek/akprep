/*
 * Every image path in one place. Files live in /public/images.
 * Reference images through this object — never type a path into a page —
 * so renaming or swapping an image is a one-line change.
 */
const base = '/images'

export const images = {
  brand: {
    logo: `${base}/vita-logo.png`,
  },
  team: {
    krissh: `${base}/team/krisshk.jpg`,
    arnav: `${base}/team/arnavr.jpg`,
  },
  admissions: {
    primary: `${base}/admissions/admission.jpg`,
    secondary: `${base}/admissions/admission2.png`,
  },
  schoolLogos: {
    columbia: `${base}/logos/columbia.png`,
    kelley: `${base}/logos/kelley.png`,
    nyu: `${base}/logos/nyu.avif`,
    penn: `${base}/logos/penn.png`,
    purdue: `${base}/logos/purdue.png`,
    rutgers: `${base}/logos/rutgers.png`,
    isenberg: `${base}/logos/umass.jpg`,
    umassAmherst: `${base}/logos/umass-amherst.png`,
    uchicago: `${base}/logos/uchicago.png`,
    berkeley: `${base}/logos/berkeley.png`,
    umich: `${base}/logos/umich.png`,
    uva: `${base}/logos/uva.png`,
    vanderbilt: `${base}/logos/vandy.png`,
  },
} as const
