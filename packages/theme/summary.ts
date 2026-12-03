/**
 * Markdown 正文的摘要：取一级标题后的第一段（文档规范要求每页开头用一两句话概述），去掉 Markdown 标记，
 * 超过 120 个字时截到句号。没有这样的段落（如首页）时返回空
 */
export function summaryOf(src: string): string {
  const lines = src.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n')
  const start = lines.findIndex((line) => line.startsWith('# '))
  if (start < 0) return ''
  const para: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (!line.trim()) {
      if (para.length) break
      continue
    }
    // 第一段不是普通文字（提示框、引用、列表、表格、代码、HTML、标题）时不取
    if (!para.length && /^(:::|>|[-*+] |\d+\. |\||```|<|#|!\[)/.test(line.trim())) return ''
    para.push(line.trim())
  }
  const text = stripInline(
    para
      // 中文行直接相连；两边都是英文、数字等字符时补一个空格，免得网址、单词粘在一起
      .join('\n')
      .replace(/([\x21-\x7e])\n(?=[\x21-\x7e])/g, '$1 ')
      .replace(/\n/g, ''),
  ).trim()
  if (text.length <= 120) return text
  const cut = text.lastIndexOf('。', 120)
  return cut > 0 ? text.slice(0, cut + 1) : text.slice(0, 120) + '…'
}

/**
 * 去掉行内的 Markdown 标记：图片、链接地址、HTML 标签和组件（如 <Badge … />，<服务器地址> 这类占位符保留）、粗体。
 * 行内代码先换成占位符，其中的 <、_ 等不当作标记处理，最后原样放回；extra 在放回之前执行，用来去掉更多标记
 */
export function stripInline(s: string, extra: (s: string) => string = (x) => x): string {
  const codes: string[] = []
  const text = s
    .replace(/`([^`]+)`/g, (_, code: string) => `\0${codes.push(code) - 1}\0`)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
  return extra(text).replace(/\0(\d+)\0/g, (_, i: string) => codes[Number(i)])
}
