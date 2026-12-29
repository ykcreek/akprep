/** Names for the sources and pages the server reports. */
export const sourceName = (s: string) =>
  ({
    direct: 'Direct / unknown',
    linkedin: 'LinkedIn',
    google: 'Google',
    bing: 'Bing',
    duckduckgo: 'DuckDuckGo',
    instagram: 'Instagram',
    facebook: 'Facebook',
    x: 'X (Twitter)',
    reddit: 'Reddit',
    youtube: 'YouTube',
    tiktok: 'TikTok',
    chatgpt: 'ChatGPT',
    perplexity: 'Perplexity',
    email: 'Email',
    other: 'Other sites',
  })[s] ?? s

export const landingName = (s: string) =>
  ({
    home: 'Home',
    'about-us': 'About',
    faq: 'FAQ',
    'interest-form': 'Interest form',
    book: 'Book a call',
    resources: 'Product pages',
    'thank-you': 'Thank-you page',
    'essay-review': 'Essay intake',
    privacy: 'Privacy',
    terms: 'Terms',
    other: 'Other pages',
  })[s] ?? s
