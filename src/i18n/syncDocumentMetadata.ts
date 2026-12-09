let activeObserver: MutationObserver | undefined

export function syncDocumentMetadata(title: string, description: string) {
  // App Router transitions can mount the next page before the old page's
  // effect cleanup. Only the current page may synchronize the document head.
  activeObserver?.disconnect()
  const apply = () => {
    if (document.title !== title) document.title = title
    document.head.querySelectorAll('title').forEach((element) => {
      if (element.textContent !== title) element.textContent = title
    })
    document.head
      .querySelectorAll<HTMLMetaElement>('meta[name="description"]')
      .forEach((element) => {
        if (element.content !== description) element.content = description
      })
  }
  apply()
  const observer = new MutationObserver(() => {
    if (activeObserver === observer) apply()
  })
  activeObserver = observer
  observer.observe(document.head, {
    attributes: true,
    attributeFilter: ['content'],
    characterData: true,
    childList: true,
    subtree: true,
  })
  return () => {
    observer.disconnect()
    if (activeObserver === observer) activeObserver = undefined
  }
}
