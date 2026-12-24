import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { Link as RouterLink, NavLink, type LinkProps as RouterLinkProps } from 'react-router-dom'
import { cx } from '@/shared/utils/cx'

const variantClass = {
  /** Underlined purple link inside text */
  inline: 'link-inline',
  /** Gray link that darkens on hover (footer, fine print) */
  subtle: 'link-subtle',
  /** Header navigation; turns purple on the current page */
  nav: 'link-nav',
  /** Admin sidebar item on the dark background; highlighted on the current page */
  sidebar: 'link-sidebar',
  /** No styling — wrap a logo or card */
  plain: '',
  /** Links that look like buttons — same classes as <Button> */
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  dark: 'btn btn-dark',
} as const

const buttonSizeClass = { sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg' } as const

export type LinkVariant = keyof typeof variantClass

interface CommonProps {
  variant?: LinkVariant
  /** Size for the button-style variants. */
  size?: keyof typeof buttonSizeClass
  fullWidth?: boolean
  className?: string
  children: ReactNode
}

/** In-app navigation — pass `to`. */
type InternalLinkProps = CommonProps & Omit<RouterLinkProps, 'className' | 'children'> & { href?: never }

/** Off-site, mailto: or tel: — pass `href`. External http(s) links open in a new tab unless `target` is set. */
type ExternalLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string; to?: never }

export type LinkProps = InternalLinkProps | ExternalLinkProps

export function Link(props: LinkProps) {
  const { variant = 'inline', size = 'md', fullWidth = false, className, ...rest } = props
  const isButton = variant === 'primary' || variant === 'secondary' || variant === 'dark'
  const classes = cx(variantClass[variant], isButton && buttonSizeClass[size], fullWidth && 'w-full', className)

  if ('to' in rest && rest.to !== undefined) {
    const routerProps = rest as Omit<InternalLinkProps, keyof CommonProps>
    // NavLink sets aria-current="page" on the active route, which link-nav styles
    return variant === 'nav' || variant === 'sidebar' ? (
      <NavLink {...routerProps} className={classes} end />
    ) : (
      <RouterLink {...routerProps} className={classes} />
    )
  }

  const { href, target, rel, ...anchorRest } = rest as Omit<ExternalLinkProps, keyof CommonProps>
  const isWeb = /^https?:\/\//.test(href)
  const resolvedTarget = target ?? (isWeb ? '_blank' : undefined)
  return (
    <a
      href={href}
      target={resolvedTarget}
      // Stop the opened page from controlling this one (reverse tabnabbing)
      rel={rel ?? (resolvedTarget === '_blank' ? 'noopener noreferrer' : undefined)}
      className={classes}
      {...anchorRest}
    />
  )
}
