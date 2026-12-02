import React, { ButtonHTMLAttributes, Ref } from 'react'
import { PlacesType } from 'react-tooltip'

import { TooltipId } from 'meta/tooltip/id'

import { IconName } from 'client/components/Icon/types'

export enum ButtonSize {
  xs = 'xs',
  s = 's',
  m = 'm',
  l = 'l',
}

export enum ButtonType {
  anonymous = 'anonymous',
  black = 'black',
  danger = 'danger',
  primary = 'primary',
  secondary = 'secondary',
  transparent = 'transparent',
}

type HtmlButtonProps = ButtonHTMLAttributes<HTMLButtonElement>
export type ButtonProps = Pick<
  HtmlButtonProps,
  'className' | 'disabled' | 'onClick' | 'onMouseEnter' | 'onMouseLeave'
> & {
  bgTransparent?: boolean
  dataTooltipContent?: string | null
  dataTooltipDelayHide?: number
  dataTooltipId?: TooltipId
  dataTooltipPlace?: PlacesType
  htmlButtonType?: HtmlButtonProps['type']
  icon?: React.ReactNode
  iconName?: IconName
  inverse?: boolean
  label?: React.ReactNode
  noBorder?: boolean
  noPrint?: boolean
  ref?: Ref<HTMLButtonElement>
  size?: ButtonSize
  type?: ButtonType
}
