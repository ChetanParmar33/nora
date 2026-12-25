// Everything the owner changes is in this file. Every page is made from it.
export const shop = {
  brand: 'Nora',
  whatsapp: '919099298708', // country code first, no plus
  instagram: '',            // like https://www.instagram.com/yourpage
  price: '₹499',
  has: ['Your names, families, date and blessing', 'Up to six functions with time and place', 'Six of your photos', 'Directions button and live countdown', 'Music', 'English or Hindi names', 'Unlimited corrections', 'Stays online with no end date']
}

// To add a design: one entry here, its site in site.mjs, its film and pictures in record.mjs.
// mood and tone become the filters on the designs page.
export const designs = [
  { id: 'mithaas', name: 'Mithaas', hindi: 'मिठास', color: '#a51d4b', mood: 'Sweet', tone: 'Saffron', opens: 'Turn the flower',
    line: 'A lotus box full of mithai, and a sweet shop behind it.',
    about: 'Your guest turns the flower on a lotus box. Sixteen petals fold open around a plate of sweets, the laddoo in the middle bursts, and they are standing in your sweet shop.',
    moments: [['Three laddoos weigh the date','Guests put them on a brass scale, and the day, the month and the year turn over.'],['A sweet for every function','A golden lid lifts at each stop: laddoos for the haldi, hot jalebi for the sangeet.'],['The recipe for the two of you','Four handfuls of your own story go into the pot, one line at a time.'],['Photos under silver leaf','Guests peel it off, one picture after another.']] },
  { id: 'panchhi', name: 'Panchhi', hindi: 'पंछी', color: '#0b5a64', mood: 'Playful', tone: 'Teal', opens: 'Bring them together',
    line: 'Two lovebirds, one branch and a tree that blooms when they meet.',
    about: 'He sits on one branch, she sits on the other. Your guest carries him across with a finger, they touch beaks, and every bud on the tree opens at once.',
    moments: [['Three little doors hide the date','Knock on each bird house and it swings open on the day, the month and the year.'],['A bird leads the way','It flies ahead as guests scroll, from one function to the next, and a feather fan opens at every stop.'],['Photos on a carousel','Guests turn your six pictures round with a finger.'],['A nest at the end','Touch it and a whole flock takes off into the evening.']] },
  { id: 'gathbandhan', name: 'Gathbandhan', hindi: 'गठबंधन', color: '#a9111f', mood: 'Embroidered', tone: 'Red', opens: 'Pull the thread',
    line: 'Two halves of an embroidered cloth and one gold thread.',
    about: 'Your names on two halves of silk, with half a flower on each. Your guest pulls the needle, gold thread draws them together, and the finished flower opens on your wedding.',
    moments: [['A pomegranate holds the date','It splits open on a month of ruby seeds. Your day is the golden one.'],['A wreath for every function','Each one spins into bloom around the haldi bowl, the dhol, the sacred fire.'],['Seven rounds of the fire','As guests scroll, seven petals light up one by one, each with its vow.'],['Photos on a red cord','They hang from gold clips and sway when a guest pushes them along.']] },
  { id: 'nazrana', name: 'Nazrana', hindi: 'नज़राना', color: '#8d0b2f', mood: 'Jewelled', tone: 'Rose', opens: 'Lift the lid',
    line: 'A jewel box with your wedding inside the ring.',
    about: 'An enamel box on blush satin. Your guest lifts the lid with a finger, a ring rises from the velvet, and they pass through it into your wedding.',
    moments: [['Three bangles hide the date','Guests turn them until the day, the month and the year line up.'],['A box for every function','Each one opens in its own colour, with a suggestion of what to wear.'],['Portraits in lockets','The enamel covers swing open on the two of you.'],['The lid closes at the end','One touch, and it opens again with a shower of petals.']] },
  { id: 'jheel', name: 'Jheel', hindi: 'झील', color: '#17226e', mood: 'Royal', tone: 'Blue', opens: 'Light the diya',
    line: 'A palace by the lake on a night full of lamps.',
    about: 'Sapphire velvet, a carved arch and one unlit diya. Your guest touches it, the curtains part and the whole lake wakes up.',
    moments: [['Three lamps hide the date','Each one your guest lights shows the day, the month, then the year.'],['Every function is a palace window','The curtains open on the haldi bowl, the dhol, the sacred fire.'],['The moon opens on the varmala','Scroll, and it grows until you are standing inside the scene.'],['Lanterns to finish','Guests touch the sky to send one up while the baraat walks past.']] },
  { id: 'silk', name: 'Resham', hindi: 'रेशम', color: '#07533f', mood: 'Traditional', tone: 'Green', opens: 'Pull the silk',
    line: 'Heavy green silk, gold thread and a lot of petals.',
    about: 'The invitation is wrapped in silk. Your guest pulls it down with a finger, and your names are stitched in gold as they watch.',
    moments: [['Three gold coins hide the date','Guests scratch them clean, like a card from the corner shop.'],['Functions on silk panels','Tap haldi and turmeric flies. Tap sangeet and the dhol plays.'],['Garlands that meet','The varmala comes together as the page moves.'],['A baraat at the end','Lamps, dhols and a white horse, walking to your venue.']] },
  { id: 'lavender', name: 'Lavender', hindi: 'लैवेंडर', color: '#5b3096', mood: 'Garden', tone: 'Purple', opens: 'Pull the jewel',
    line: 'A lace veil, peacocks and a garden of swings.',
    about: 'A laced veil held by a single jewel. One pull, the lacing comes undone and the veil lifts on your names.',
    moments: [['A garden with a swing for each function','Guests walk past them sideways and can give each one a push.'],['Photos in a stack','They flick through your pictures one by one, like prints on a table.'],['Portraits in flower hoops','The two of you, framed in lavender and roses.'],['Your palace through a window','The venue, with directions one tap away.']] }
] as const
export type Design = typeof designs[number]

// Real reviews only. This section stays hidden until there is at least one: { text, name, city }
export const reviews: { text: string, name: string, city: string }[] = []

export const questions = [
  ['Can we see it before we pay?', 'Yes. Open the full demo of any design here. It is the real invitation, with a sample couple in it.'],
  ['Do our guests need an app?', 'No. You send a link. It opens in the browser of any recent phone or computer.'],
  ['What do you need from us?', 'Names, family names, date, functions with time and place, and the photos you want. Send it all in one WhatsApp chat.'],
  ['The venue changed after we sent the link. Now what?', 'Tell us. We change it on the same link, so nobody needs a new one.'],
  ['Can the names be in Hindi?', 'Yes. Send them in Hindi and we set them in Hindi.'],
  ['When does the music start?', 'When a guest opens the invitation. A button on the page turns it off.'],
  ['Can guests reply on it?', 'Not on the page. They reply to you on WhatsApp, where you sent the link.'],
  ['Are the photos in the designs real couples?', 'No, they are illustrations. Your own photos take their place.']
]

export const checklist = ['Bride and groom, and how to spell both names', 'Parents’ names', 'Wedding date and time', 'Each function: name, day, time, place', 'Venue with its Google Maps link', 'Six photos', 'One line about each of you, if you like']

export const demo = (id: string) => `${id}/#names=Neha~Chetan`
export const chat = (text: string) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`
export const order = (design: string) => chat(`Hello! We would like the ${design} invitation. Please tell us the next step.`)
