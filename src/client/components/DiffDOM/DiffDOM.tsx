import React, { useMemo, useRef } from 'react'

import { Htmls } from 'utils/htmls'

import { useDOMChanges } from './hooks/useDOMChanges'
import { cleanDOM } from './hooks/utils'
import { DiffDOMProps } from './types'

const DiffDOM: React.FC<DiffDOMProps> = (props) => {
  const { current: currentUnsafe = '', prev: prevUnsafe = '' } = props

  const current = useMemo<string>(() => Htmls.sanitize(currentUnsafe), [currentUnsafe])
  const prev = useMemo<string>(() => Htmls.sanitize(prevUnsafe), [prevUnsafe])

  const ref = useRef<HTMLDivElement>(null)
  const __html = useMemo<string>(() => cleanDOM(prev), [prev])
  useDOMChanges({ current, prev, ref })

  return <div ref={ref} className="editorWYSIWYG jodit-wysiwyg diff-text" dangerouslySetInnerHTML={{ __html }} />
}

export default DiffDOM
