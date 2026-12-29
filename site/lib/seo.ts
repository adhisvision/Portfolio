/* What Google and shared links show for each page. The same titles and descriptions stand in public/p/*.html. */
import type { Metadata } from 'next'
export const SITE = 'https://adhisvision.github.io'
const PAGES = {
  "home": [
    "Adhithyan Sivakumar | 2D Animator & Motion Designer, Bengaluru",
    "Adhithyan Sivakumar is a 2D animator and motion graphics designer in Bengaluru, India. Watch his brand films, reels, sports, logo and AI animation work."
  ],
  "portfolio": [
    "Portfolio: 2D Animation & Motion Graphics | Adhithyan Sivakumar",
    "123 works by Adhithyan Sivakumar: 2D animation, motion graphic reels, brand stories, AI films, logo animation, out of home screens and sports films."
  ],
  "about": [
    "About Adhithyan Sivakumar | 2D Animator, Bengaluru",
    "4+ years in 2D animation and motion graphics. Adhithyan Sivakumar is a senior motion graphics designer at Unico Creative Studios in Bengaluru."
  ],
  "contacts": [
    "Contact Adhithyan Sivakumar | Motion Designer, Bengaluru",
    "Have an animation or motion graphics project? Contact Adhithyan Sivakumar in Bengaluru by phone, email, Instagram or LinkedIn, or send a message here."
  ],
  "privacy": [
    "Privacy & cookies | Adhithyan Sivakumar",
    "How Adhithyan Sivakumar uses the details you send through the contact form on this website."
  ]
} as const
export const seo = (k: keyof typeof PAGES): Metadata => {
  const [title, description] = PAGES[k], url = `${SITE}/${k}/`
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'website', url, title, description, siteName: 'Adhithyan Sivakumar', locale: 'en_IN', images: [{ url: `${SITE}/share.jpg`, width: 1200, height: 630, alt: 'Adhithyan Sivakumar, 2D and motion designer' }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE}/share.jpg`] },
  }
}
export const person = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: 'Adhithyan Sivakumar', url: SITE + '/', image: SITE + '/share.jpg',
  jobTitle: 'Senior motion graphics designer', worksFor: { '@type': 'Organization', name: 'Unico Creative Studios' },
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
  knowsAbout: ['2D animation', 'Motion graphics', 'Conceptual art', 'AI films', 'Logo animation'],
  sameAs: ['https://www.linkedin.com/in/adhisvision/', 'https://www.instagram.com/adhis_vision/'],
})
