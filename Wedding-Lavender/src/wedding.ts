// Preview content. Confirm with both families before sharing.
const ceremony = '2027-01-26T18:00:00+05:30'
const venue = 'Umaid Bhawan Palace'
export const wedding = {
  bride: {
    first: 'Neha', full: 'Neha', parents: '',
    portrait: 'art/neha.webp', line: 'She saves every train ticket and always orders one more cup of chai.'
  },
  groom: {
    first: 'Chetan', full: 'Chetan', parents: '',
    portrait: 'art/chetan.webp', line: 'He finds the quietest rooftops in every city and the best kachoris by sunrise.'
  },
  blessing: '॥ श्री गणेशाय नमः ॥',
  note: 'Somewhere between our first cup of chai and all the train rides home, we became a family. It would mean the world to us to have you there as we make it official.',
  ceremony, baraat: '16:30', zone: 'Asia/Kolkata',
  venue, city: 'Jodhpur', state: 'Rajasthan', address: 'Circuit House Road', mapsUrl: '',
  features: { intro: true, gallery: true },
  events: [
    { name: 'Ring Ceremony', day: '2027-01-23', time: '11:00', venue: 'The Lake Terrace', art: 'rings', tint: '#f6b9cf' },
    { name: 'Haldi & Mehendi', day: '2027-01-24', time: '10:00', venue: 'Courtyard Garden', art: 'haldi', tint: '#ffd773' },
    { name: 'Mayra', day: '2027-01-25', time: '11:00', venue: 'The Marwar Hall', art: 'mayra', tint: '#f7a58f' },
    { name: 'Sangeet', day: '2027-01-25', time: '19:00', venue: 'Palace Lawns', art: 'sangeet', tint: '#b9a0ef' },
    { name: 'Wedding', day: ceremony.slice(0,10), time: ceremony.slice(11,16), venue, art: 'fire', tint: '#ef8fa6' },
    { name: 'Reception', day: '2027-01-27', time: '19:30', venue: 'The Grand Ballroom', art: 'reception', tint: '#a9d8c4' }
  ],
  photos: [
    { src: 'art/chai.webp', alt: 'The couple laughing over chai' },
    { src: 'art/arches.webp', alt: 'Walking together beneath palace arches' },
    { src: 'art/hands.webp', alt: 'Joined hands with mehendi and gold bangles' },
    { src: 'art/twirl.webp', alt: 'A twirl in a deep red sari' },
    { src: 'art/sunset.webp', alt: 'A quiet moment together at sunset' },
    { src: 'art/smile.webp', alt: 'Side by side on the terrace' }
  ],
  sampleArt: true
}

// The shop can show this design with other names: #names=Asha~Rohan. They stay in the visitor's own browser.
// Adding &skip leaves out the opening, for the small phone on the shop's first page.
const link=(globalThis.location?.hash??'').slice(1).split('&')
export const skipped=link.includes('skip')
export const previewed=(()=>{try{const [a,b]=decodeURIComponent(link.find(s=>s.startsWith('names='))?.slice(6)??'').split('~').map(s=>s.replace(/[^\p{L}\p{M} .'-]/gu,'').trim().slice(0,14))
  if(a)wedding.bride.first=wedding.bride.full=a;if(b)wedding.groom.first=wedding.groom.full=b;return !!(a&&b)}catch{return false}})()
globalThis.window?.addEventListener('hashchange',()=>location.reload())
