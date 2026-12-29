/*
 * The shared component library. Pages import only from here:
 *   import { Section, Heading, Text } from '@/shared/components'
 */

// Layout
export { Box, type BoxProps } from './Box/Box'
export { Stack, type StackProps } from './Stack/Stack'
export { Grid, type GridProps } from './Grid/Grid'
export { Split, type SplitProps } from './Split/Split'
export { Container, type ContainerProps } from './Container/Container'
export { Section, type SectionProps } from './Section/Section'

// Typography
export { Heading, type HeadingProps } from './Heading/Heading'
export { SectionHeader, type SectionHeaderProps } from './SectionHeader/SectionHeader'
export { Text, type TextProps } from './Text/Text'
export { Eyebrow, type EyebrowProps } from './Eyebrow/Eyebrow'
export { Link, type LinkProps } from './Link/Link'
export { List, ListItem, type ListProps } from './List/List'
export { Divider, type DividerProps } from './Divider/Divider'

// Media
export { Image, type ImageProps } from './Image/Image'
export { LogoWall, type LogoWallProps, type Logo } from './LogoWall/LogoWall'

// Content blocks
export { Card, type CardProps } from './Card/Card'
export { CardTitle, type CardTitleProps } from './Card/CardTitle'
export { Feature, type FeatureProps } from './Feature/Feature'
export { Price, type PriceProps } from './Price/Price'
export { Timeline, type TimelineProps, type TimelineStep } from './Timeline/Timeline'
export {
  Document,
  DocumentSection,
  DocumentSummary,
  type DocumentProps,
  type DocumentSectionProps,
  type DocumentSummaryProps,
} from './Document/Document'

export { Accordion, type AccordionProps, type AccordionItem } from './Accordion/Accordion'
export { Embed, type EmbedProps } from './Embed/Embed'
export { isEmbeddable } from '../utils/embed'

export { EmailCapture, type EmailCaptureProps, type SignupSource } from './EmailCapture/EmailCapture'
export { Testimonials, type Testimonial } from './Testimonials/Testimonials'

// Data display
export { Badge, type BadgeProps } from './Badge/Badge'
export { DataField, DataList, type DataFieldProps, type DataListProps } from './DataField/DataField'
export { DataTable, type DataTableProps, type Column } from './DataTable/DataTable'
export { StatCard, type StatCardProps } from './StatCard/StatCard'
export { Placeholder, type PlaceholderProps } from './Placeholder/Placeholder'

// Feedback & overlays
export { Alert, type AlertProps } from './Alert/Alert'
export { LoadingScreen, type LoadingScreenProps } from './LoadingScreen/LoadingScreen'
export { Overlay, type OverlayProps } from './Overlay/Overlay'

// Actions & forms
export { Button, type ButtonProps } from './Button/Button'
export { Form, Field, FieldError, type FormProps, type FieldProps } from './Form/Form'
export { Fieldset, type FieldsetProps } from './Fieldset/Fieldset'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { ChoiceGroup, type ChoiceGroupProps, type Choice } from './ChoiceGroup/ChoiceGroup'
export { Honeypot } from './Honeypot/Honeypot'
export { Label, type LabelProps } from './Label/Label'
export { Input, type InputProps } from './Input/Input'
export { Textarea, type TextareaProps } from './Textarea/Textarea'
export { Select, type SelectProps, type SelectOption } from './Select/Select'
export { Glow } from './Glow/Glow'
