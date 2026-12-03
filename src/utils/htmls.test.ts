import { Htmls } from 'utils/htmls'

describe('Htmls.sanitize', () => {
  test('preserves link target and rel attributes', () => {
    const input = '<a href="https://example.com" target="_blank" rel="nofollow">Example</a>'
    const output = Htmls.sanitize(input)

    expect(output).toContain('href="https://example.com"')
    expect(output).toContain('target="_blank"')
    expect(output).toContain('rel="nofollow"')
  })

  test('removes script, event handlers and javascript: links', () => {
    const input =
      '<p>text</p><img src="x" onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">link</a>'
    const output = Htmls.sanitize(input)

    expect(output).toContain('<p>text</p>')
    expect(output).not.toContain('onerror')
    expect(output).not.toContain('<script')
    expect(output).not.toContain('javascript:')
  })
})
