import { twMerge } from 'tailwind-merge'

/**
 * Join class names, skipping falsy values. When two classes set the same
 * property (e.g. a component's default `h-auto` and a caller's `h-[38px]`),
 * the later one wins — so a `className` passed in always overrides the default.
 */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes)
}
