(() => {
  let sequence = 0

  function enhanceDetails(details) {
    if (details.dataset.accordionEnhanced === 'true') return
    const summary = details.querySelector(':scope > summary')
    if (!summary) return

    const group = details.closest('.faq, .acc')
    const isFaq = group?.classList.contains('faq')
    const initiallyOpen = details.hasAttribute('open')

    if (!group) {
      enhanceDisclosure(details, summary, initiallyOpen)
      return
    }

    const triggerId = `sim-accordion-trigger-${++sequence}`
    const panelId = `sim-accordion-panel-${sequence}`
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.className = isFaq ? 'faq-accordion-trigger' : 'product-accordion-trigger'
    trigger.id = triggerId
    trigger.setAttribute('aria-expanded', String(initiallyOpen))
    trigger.setAttribute('aria-controls', panelId)
    trigger.innerHTML = summary.innerHTML

    const panel = document.createElement('div')
    panel.className = 'faq-accordion-panel'
    panel.id = panelId
    panel.setAttribute('role', 'region')
    panel.setAttribute('aria-labelledby', triggerId)
    panel.setAttribute('aria-hidden', String(!initiallyOpen))
    if (!initiallyOpen) panel.setAttribute('inert', '')

    const inner = document.createElement('div')
    inner.className = 'faq-accordion-panel-inner'
    for (const child of [...details.childNodes]) {
      if (child !== summary) inner.append(child)
    }
    panel.append(inner)
    summary.remove()
    details.removeAttribute('open')
    details.append(trigger, panel)
    details.dataset.accordionEnhanced = 'true'

    trigger.addEventListener('click', () => {
      const opening = trigger.getAttribute('aria-expanded') !== 'true'
      if (opening && group) {
        for (const sibling of group.querySelectorAll('details[data-accordion-enhanced="true"]')) {
          if (sibling === details) continue
          const siblingTrigger = sibling.querySelector(':scope > button[aria-controls]')
          const siblingPanel = sibling.querySelector(':scope > .faq-accordion-panel')
          siblingTrigger?.setAttribute('aria-expanded', 'false')
          siblingPanel?.setAttribute('aria-hidden', 'true')
          siblingPanel?.setAttribute('inert', '')
        }
      }
      trigger.setAttribute('aria-expanded', String(opening))
      panel.setAttribute('aria-hidden', String(!opening))
      if (opening) panel.removeAttribute('inert')
      else panel.setAttribute('inert', '')
    })
  }

  function enhanceDisclosure(details, summary, initiallyOpen) {
    const triggerId = `sim-disclosure-trigger-${++sequence}`
    const panelId = `sim-disclosure-panel-${sequence}`
    const panel = document.createElement('div')
    panel.className = 'faq-accordion-panel'
    panel.id = panelId
    panel.setAttribute('role', 'region')
    panel.setAttribute('aria-labelledby', triggerId)
    panel.setAttribute('aria-hidden', String(!initiallyOpen))
    if (!initiallyOpen) panel.setAttribute('inert', '')

    const inner = document.createElement('div')
    inner.className = 'faq-accordion-panel-inner'
    for (const child of [...details.childNodes]) {
      if (child !== summary) inner.append(child)
    }
    panel.append(inner)
    summary.id = triggerId
    summary.setAttribute('aria-expanded', String(initiallyOpen))
    summary.setAttribute('aria-controls', panelId)
    details.removeAttribute('open')
    details.append(panel)
    summary.addEventListener('click', (event) => {
      event.preventDefault()
      const opening = summary.getAttribute('aria-expanded') !== 'true'
      summary.setAttribute('aria-expanded', String(opening))
      panel.setAttribute('aria-hidden', String(!opening))
      if (opening) {
        details.setAttribute('open', '')
        panel.removeAttribute('inert')
      } else {
        panel.setAttribute('inert', '')
      }
    })
    panel.addEventListener('transitionend', (event) => {
      if (event.target === panel && event.propertyName === 'grid-template-rows' && panel.getAttribute('aria-hidden') === 'true') {
        details.removeAttribute('open')
      }
    })
    details.dataset.accordionEnhanced = 'true'
  }

  function enhance(root) {
    if (root.matches?.('details')) enhanceDetails(root)
    root.querySelectorAll?.('details').forEach(enhanceDetails)
  }

  enhance(document)
  new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) enhance(node)
      })
    }
  }).observe(document.body, { childList: true, subtree: true })
})()
