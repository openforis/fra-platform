import { Htmls } from 'utils/htmls'

// Jodit adds empty line breaks inside divs (<div><br></div>) at the start
export const _sanitizeEditorValue = (html: string): string => Htmls.sanitize(html).replace(/(<div><br><\/div>)*/, '')
