import { Parser } from 'htmlparser2'
import rehypeParse from 'rehype-parse'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema, Options } from 'rehype-sanitize'
import rehypeStringify from 'rehype-stringify'
import { unified } from 'unified'

import { Objects } from 'utils/objects'

const tableTags = ['table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr']

const linkTagsAttributes = ((): typeof defaultSchema.attributes.a => {
  const defaultAttributes = defaultSchema.attributes?.a ?? []
  return [...defaultAttributes, 'rel', 'target']
})()

const tableTagsAttributes = tableTags.reduce<Partial<Options['attributes']>>((acc, tag) => {
  const defaultAttributes = defaultSchema.attributes[tag] || []
  acc[tag] = [...defaultAttributes, 'style']
  return acc
}, {})

const schema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, 'u', ...tableTags],
  attributes: {
    ...defaultSchema.attributes,
    a: linkTagsAttributes,
    ...tableTagsAttributes,
  },
}

const processor = unified()
  .use(rehypeRaw)
  .use(rehypeSanitize, schema)
  .use(rehypeParse, { fragment: true })
  .use(rehypeStringify)

// removes scripts, event handlers, javascript: links and tags/attributes not in the schema
const sanitize = (html: string): string => processor.processSync(html).toString()

type HtmlLink = {
  link: string | null
  name: string
}

const getLinks = (html: string): Array<HtmlLink> => {
  if (Objects.isEmpty(html)) return []

  const links: Array<HtmlLink> = []

  let currentLink: HtmlLink | null = null
  const parser = new Parser(
    {
      onopentag(name, attributes): void {
        if (name === 'a') {
          currentLink = {
            link: attributes.href ?? null,
            name: '',
          }
        }
      },
      ontext(text): void {
        if (currentLink) {
          currentLink.name += text
        }
      },
      onclosetag(tagname): void {
        if (tagname === 'a' && currentLink) {
          links.push(currentLink)
          currentLink = null
        }
      },
    },
    { decodeEntities: true }
  )

  parser.write(html)
  parser.end()

  return links
}

export const Htmls = {
  getLinks,
  sanitize,
  tableTags,
}
