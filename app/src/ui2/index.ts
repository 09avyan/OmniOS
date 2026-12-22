import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
import './fonts.css'
import './shop.css'
import './customer.css'

// Screens that bring their own first-look stylesheet later (customer shop, sign-up): it still downloads, but does not apply here.
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n instanceof HTMLLinkElement && n.rel === 'stylesheet') n.media = 'not all' }))).observe(document.head, { childList: true })
