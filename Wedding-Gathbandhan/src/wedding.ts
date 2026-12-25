// Everything a guest reads about this wedding lives here.
// SAMPLE: venue, schedule, bios, note and pictures are not confirmed by the families yet.
export const wedding = {
  bride: { first: 'Neha', full: 'Neha', parents: '', portrait: 'art/neha.webp',
    line: 'She saves every train ticket and always orders one more cup of chai.' },
  groom: { first: 'Chetan', full: 'Chetan', parents: '', portrait: 'art/chetan.webp',
    line: 'He finds the quietest rooftops in every city and the best kachoris by sunrise.' },
  blessing: '॥ श्री गणेशाय नमः ॥',
  note: 'It took one cup of chai to start talking and a hundred train rides to never stop.',
  ceremony: '2027-01-26T18:00:00+05:30', baraat: '16:30', zone: 'Asia/Kolkata',
  venue: 'Umaid Bhawan Palace', address: 'Circuit House Road', city: 'Jodhpur', state: 'Rajasthan', mapsUrl: '',
  // art = a picture in public/art; wear and colors are a suggestion for guests
  events: [
    { name: 'Ring Ceremony', day: '2027-01-23', time: '11:00', venue: 'The Lake Terrace', art: 'rings', wear: 'Rose and blush', colors: ['#e58aa0', '#f6d5cf', '#b8325f'] },
    { name: 'Haldi & Mehendi', day: '2027-01-24', time: '10:00', venue: 'Courtyard Garden', art: 'haldi', wear: 'Marigold and leaf', colors: ['#f2b134', '#fff0c2', '#3f8f5b'] },
    { name: 'Mayra', day: '2027-01-25', time: '11:00', venue: 'The Marwar Hall', art: 'mayra', wear: 'Bandhani reds', colors: ['#c22a25', '#f08a4b', '#f6d28a'] },
    { name: 'Sangeet', day: '2027-01-25', time: '19:00', venue: 'Palace Lawns', art: 'sangeet', wear: 'Violet and silver', colors: ['#5b34a8', '#c9b7f0', '#d9dbe6'] },
    { name: 'Wedding', day: '2027-01-26', time: '18:00', venue: 'Umaid Bhawan Palace', art: 'fire', wear: 'Ruby and gold', colors: ['#8d0b2f', '#d9a441', '#f7e6cf'] },
    { name: 'Reception', day: '2027-01-27', time: '19:30', venue: 'The Grand Ballroom', art: 'reception', wear: 'Emerald evening', colors: ['#0a6a52', '#12352c', '#d8c08a'] }
  ],
  // The seven steps round the fire: what each one asks for
  vows: [['अन्न','To feed each other, and whoever comes to our door'],['बल','To be strong for each other'],['समृद्धि','To earn honestly and share it'],['सुख','To find joy in ordinary days'],['परिवार','To care for both our families'],['आरोग्य','To grow old in good health'],['मित्रता','To stay best friends, always']],
  photos: [
    { src: 'art/chai.webp', alt: 'Laughing over chai' },
    { src: 'art/arches.webp', alt: 'Walking under the palace arches' },
    { src: 'art/hands.webp', alt: 'Hand in hand, mehendi still fresh' },
    { src: 'art/twirl.webp', alt: 'A twirl in the red sari' },
    { src: 'art/sunset.webp', alt: 'A quiet minute at sunset' },
    { src: 'art/smile.webp', alt: 'Side by side on the terrace' }
  ],
  sampleArt: true
}

// The shop can show this design with other names: #names=Asha~Rohan. They stay in the visitor's own browser.
// Adding &skip leaves out the opening.
const link=(globalThis.location?.hash??'').slice(1).split('&')
export const skipped=link.includes('skip')
export const previewed=(()=>{try{const [a,b]=decodeURIComponent(link.find(s=>s.startsWith('names='))?.slice(6)??'').split('~').map(s=>s.replace(/[^\p{L}\p{M} .'-]/gu,'').trim().slice(0,14))
  if(a)wedding.bride.first=wedding.bride.full=a;if(b)wedding.groom.first=wedding.groom.full=b;return !!(a&&b)}catch{return false}})()
globalThis.window?.addEventListener('hashchange',()=>location.reload())
