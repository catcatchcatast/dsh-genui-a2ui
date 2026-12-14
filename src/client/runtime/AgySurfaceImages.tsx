import { type ReactNode, useRef } from 'react'
import { useMountedDomBehavior } from '../dom-hooks.ts'

export function mountAgyImages(root: HTMLElement | null): (() => void) | undefined {
  if (!root) return undefined
  const doc = root.ownerDocument
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K] =>
    doc.createElement(tag)
  const compareSelector = '[data-a2ui-imagecompare]'
  const skipSelector =
    'button,a[href],label,[role=button],[role=link],[contenteditable=true],[data-a2ui-no-lightbox],dialog'
  let modal: HTMLDialogElement | null = null

  function close(): void {
    if (modal) {
      modal.close()
      modal.remove()
      modal = null
    }
  }

  function show(images: readonly HTMLImageElement[]): void {
    const list = images.filter(
      (img) => img.complete && img.naturalWidth && (img.currentSrc || img.src),
    )
    if (!list.length) return
    close()
    const box = (modal = make('dialog'))
    box.setAttribute('aria-label', '图片大图预览')
    box.style.cssText =
      'width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#10121aed;color:white;display:grid;place-items:center;overflow:hidden;overscroll-behavior:contain'
    const pic = make('img')
    const bar = make('div')
    bar.style.cssText =
      'position:absolute;top:16px;right:16px;display:flex;gap:8px;flex-wrap:wrap;max-width:95vw'
    pic.style.cssText = 'max-width:95vw;max-height:84dvh;touch-action:none;cursor:grab'
    pic.draggable = false
    let scale = 1
    let x = 0
    let y = 0
    let drag: [number, number] | null = null

    function paint(): void {
      pic.style.transform = `translate(${x}px,${y}px) scale(${scale})`
    }
    function reset(): void {
      scale = 1
      x = 0
      y = 0
      paint()
    }
    function zoom(delta: number): void {
      scale = Math.min(8, Math.max(1, scale * delta))
      if (scale === 1) reset()
      else paint()
    }
    function choose(img: HTMLImageElement): void {
      pic.alt = img.alt || '图片预览'
      pic.referrerPolicy = img.referrerPolicy || 'no-referrer'
      pic.src = img.currentSrc || img.src
      reset()
    }
    function addAction(text: string, fn: () => void): void {
      const btn = make('button')
      btn.type = 'button'
      btn.textContent = text
      btn.style.cssText =
        'background:#263347;color:white;padding:8px 12px;border:1px solid #ffffff44;border-radius:8px;cursor:pointer'
      btn.onclick = fn
      bar.append(btn)
    }

    choose(list[0]!)
    if (list.length > 1) {
      for (let i = 0; i < list.length; i++) {
        const img = list[i]!
        addAction(img.alt || `图 ${i + 1}`, () => choose(img))
      }
    }
    addAction('−', () => zoom(0.8))
    addAction('+', () => zoom(1.25))
    addAction('复位', reset)
    addAction('关闭', close)

    box.append(pic, bar)
    box.onclick = (e) => {
      if (e.target === box) close()
    }
    box.oncancel = (e) => {
      e.preventDefault()
      close()
    }
    box.onkeydown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
    }
    pic.onwheel = (e) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2)
    }
    pic.ondblclick = () => (scale === 1 ? zoom(2) : reset())
    pic.onpointerdown = (e) => {
      pic.setPointerCapture(e.pointerId)
      drag = [e.clientX - x, e.clientY - y]
    }
    pic.onpointermove = (e) => {
      if (drag) {
        x = e.clientX - drag[0]
        y = e.clientY - drag[1]
        paint()
      }
    }
    pic.onlostpointercapture = () => {
      drag = null
    }

    doc.body.append(box)
    box.showModal()
  }

  function onClick(e: MouseEvent): void {
    const target = e.target as HTMLElement | null
    if (e.defaultPrevented || !target) return
    const compareBtn = target.closest('[data-a2ui-compare-zoom="true"]')
    if (compareBtn) {
      const card = compareBtn.closest(compareSelector)
      if (card) {
        e.stopPropagation()
        show([...card.querySelectorAll('img')])
      }
      return
    }
    if (target.tagName !== 'IMG' || target.closest(`${skipSelector},${compareSelector}`)) {
      return
    }
    show([target as HTMLImageElement])
  }

  root.addEventListener('click', onClick)

  return () => {
    root.removeEventListener('click', onClick)
    close()
  }
}

export function AgySurfaceImages({ children }: { readonly children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null)
  useMountedDomBehavior(ref, mountAgyImages)
  return (
    <div ref={ref} style={{ display: 'contents' }} data-agy-surface="">
      {children}
    </div>
  )
}
