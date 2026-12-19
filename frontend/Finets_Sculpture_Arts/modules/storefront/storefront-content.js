const CARD_COLOR_PAIRS = [
  ['#dbeafe', '#1e3a6e'],
  ['#e4f5c8', '#2f5a1a'],
  ['#fdebd2', '#7a4318'],
  ['#fddde0', '#7a2631'],
  ['#e6dcfa', '#3f2a7a'],
  ['#d3f1ec', '#175a52'],
  ['#fff1b8', '#6b5410'],
  ['#e1e6ee', '#2a3550'],
];

const COLLECTIONS = [
  ['Mold ready', 'thor', '#6a4bc4', '#b9a2f0'],
  ["What's new?", 'mech', '#c23a6a', '#f58bb0'],
  ['Busts', 'bust', '#8a6a1e', '#e6c071'],
  ['Large-scale', 'wizard', '#1f6f7a', '#6fd0d8'],
];

const BURST_CLIP_PATH =
  'polygon(' +
  Array.from(
    {
      length: 28,
    },
    (_, i) => {
      const r = i % 2 ? 41 : 50,
        t = (i * Math.PI) / 14;
      return (50 + r * Math.cos(t)).toFixed(1) + '% ' + (50 + r * Math.sin(t)).toFixed(1) + '%';
    },
  ).join(',') +
  ')';

const HERO_STAGES = [
  ['Concept', 'You approve a 3D model first. Rotate it, ask for changes, then sign off.', 'sw'],
  ['Print', 'Printed in resin, in separate parts that are assembled later.', 'sw'],
  ['Sand', 'Seams blended and the surface sanded smooth.', 'sw'],
  ['Paint', 'Primed, then colors mixed to match your picture and applied by hand or spray.', 'sw'],
];

const SHARE_LINKS = [
  ['facebook', 'Facebook', '#1877f2', 'f'],
  ['instagram', 'Instagram', '#d62976', '◎'],
  ['messenger', 'Messenger', '#0084ff', 'm'],
  ['pinterest', 'Pinterest', '#e60023', 'P'],
  ['x', 'X', '#111', 'X'],
  ['copy', 'Copy link', '#586378', '⎘'],
];

const BUILD_STEPS = [
  ['3D printing', 'Every part is printed in resin from the approved 3D model.'],
  ['Sanding', 'Seams removed and every surface smoothed.'],
  ['Priming', 'A gray or white primer goes on first, so the colors sit evenly.'],
  ['Painting', 'Colors mixed to match your picture, then hand-painted or sprayed depending on the detail.'],
  ['Assembly', 'Parts joined in the assembly section, then a final quality check and bubble-wrap packing.'],
];

const COLLECTOR_POSTS = [
  ['Anya Forger', 'Los Angeles, USA', '@jm_collects', 'she arrived in one piece!! the gold trim is unreal', 230, IMG.anya],
  [
    'Pikachu',
    'Manila, Philippines',
    '@kring_r',
    'Santa hat season. Everyone in the store wants a photo with him.',
    230,
    IMG.pika,
  ],
  ['Deku', 'Singapore', '@wei.collects', 'packed so well, and the weekly progress photos made the wait easy.', 290, IMG.deku1],
  [
    'War Machine',
    'Sydney, Australia',
    '@sam_syd',
    'the panel detail is crazy. Shipping took a week, totally worth it.',
    230,
    IMG.wm,
  ],
  ['Loki', 'London, United Kingdom', '@tnguyen_uk', 'scepter and cape came out perfect, thanks again', 270, IMG.lokis],
  ['Hulk', 'Cebu, Philippines', '@rcabrera', 'garden guardian. The torn pants paint is amazing.', 310, IMG.hulk],
  ['Maleficent bust', 'Dubai, UAE', '@mo_alk', 'the face detail is sharper than I expected.', 300, IMG.mal],
  ['Deadpool', 'Toronto, Canada', '@jfontaine', 'she approves! Great gift, arrived tracked and well packed.', 270, IMG.dead],
  [
    'Optimus Prime',
    'Auckland, New Zealand',
    '@dkim.nz',
    'the paint wear looks just like the show. Huge presence.',
    310,
    IMG.optimus,
  ],
  ['Loki', 'Hamburg, Germany', '@petra.s', 'tracked every step to Hamburg. Worth the wait!', 290, IMG.lokiw],
  ['Wolverine', 'Chicago, USA', '@bl_chi', 'right at home in the new office.', 270, IMG.wolvo],
  [
    'Thor',
    'Tokyo, Japan',
    '@mjk_tokyo',
    'on the shelf now. came with a little certificate, nice touch',
    320,
    IMG.thor,
  ],
  ['Elsa bust', 'Honolulu, USA', '@cdelacruz', 'the braid detail is beautiful.', 230, IMG.elsa],
  ['The Riddler', 'Paris, France', '@lgautier', 'the question-mark paint is so clean.', 310, IMG.riddler],
  ['Majin Buu', 'Kuala Lumpur, Malaysia', '@hafiz.t', 'looks angry in the best way.', 280, IMG.buu],
  ['Pikachu', 'Bangkok, Thailand', '@nong_p', 'greeting everyone at our pop-up!', 230, IMG.pikas],
  ['Deku', 'Taipei, Taiwan', '@aw_taipei', 'love the side profile. Boots and gear are spot on.', 290, IMG.deku3],
];

const SOCIAL_LINKS = [
  ['Facebook', 'f', 'https://www.facebook.com/'],
  ['Instagram', '◎', 'https://www.instagram.com/'],
  ['Email', '✉', 'mailto:hello@finets.example'],
];

const FAQ_ENTRIES = {
  General: [
    [
      'How does a commission work?',
      'You send an inquiry with a picture of the character or sculpture, the size and how many pieces you need. We prepare a 3D concept you can rotate and approve, then a quotation. After you accept, we build in stages and post a photo after each one.',
    ],
    [
      'How long does a build take?',
      'Most statues take 2–3 months. Large-scale pieces can take 3–6 months. The time depends on how complex the design is and on whether materials and parts arrive on time. Your timeline shows every stage and flags delays.',
    ],
    [
      'Can I ask for a character that is not in the catalog?',
      'Yes. Every statue is made to order. Use "Send a custom inquiry" and attach up to your reference images (.jpg or .png, 10 MB each).',
    ],
    ['What are the statues made of?', 'Resin, 3D printed. Resin is the only material we print with.'],
    [
      'What is the smallest size you accept?',
      'Sculptures must be at least 3 feet (91 cm) tall. We do not accept anything smaller. There is no upper limit, and sculptures over 7 feet (213 cm) can be ordered.',
    ],
    [
      'Can I order more than one piece?',
      'Yes. There is no limit to the number of designs you can order. Size and quantity can be negotiated with the Owner before you accept the quotation. Our crew makes about five sculptures per person each month, so large orders take longer.',
    ],
    [
      'Which characters do you make?',
      'Movie, game and anime characters. Marvel characters are our most requested designs. Please send a clear image of the character or sculpture you want.',
    ],
    [
      'Can I change the pose after I approve the concept?',
      'Changing the pose after the design is final means the sculpture has to be produced all over again, so please settle the pose before you approve.',
    ],
    [
      'How big are the statues?',
      'Anything from 3 feet (91 cm) up. Most are 1:1 life-size, around 175–190 cm. Busts are about 70 cm. Large-scale pieces such as dragons are priced separately.',
    ],
    [
      'Do you keep ready-made stock?',
      'No. Every piece is printed for the person who ordered it, so there is no sold-out list.',
    ],
  ],
  Shipping: [
    [
      'Do you ship worldwide?',
      'Yes, by courier (FedEx or J&T depending on destination). Each shipment has a tracking waybill that appears on your commission.',
    ],
    [
      'How is the statue packed?',
      'In bubble wrap, before it is stored or shipped. Large parts such as wings or a cape panel are made detachable so the package stays compact.',
    ],
    [
      'Do I pay customs or import fees?',
      'Import duties and taxes are set by your country and are paid by the receiver. Please check your local rules before ordering.',
    ],
    [
      'What if it is damaged in transit?',
      'Tell us within a few days of delivery and attach photos. We review the claim with the courier and offer repair when possible.',
    ],
    [
      'When will it arrive?',
      'Delivery time depends on the destination and courier. You will see the estimate once QA passes and the shipment is booked.',
    ],
  ],
  Payment: [
    ['How do I pay?', 'Through eBay or PayPal, never on this website. This keeps buyer protection on your side.'],
    ['When do I pay?', 'After you have approved the 3D concept and accepted the quotation.'],
    [
      'What is in the quotation?',
      'Material cost, labor cost and an overhead markup, shown separately with the total. You can accept it or reject it with notes.',
    ],
    ['What currency are prices in?', 'Philippine pesos. PayPal and eBay show the converted amount at checkout.'],
    [
      'Prices on this page say "From". Why?',
      'The final price depends on size, finish and base. You will always see the exact total in your quotation before paying anything.',
    ],
  ],
  Concepts: [
    [
      'What is a 3D concept?',
      'A digital model of your statue that you can rotate 360 degrees and zoom. We make changes until you approve it, and the approval is recorded.',
    ],
    [
      'How do revisions work?',
      'Each upload becomes a new version (v1.0, v1.1, and so on). You can request changes with notes or approve the latest version.',
    ],
    [
      'What does "Mold ready" mean?',
      'We made a mold for that design in the past and still have it, so it can finish sooner. New designs are 3D printed because making molds became too costly.',
    ],
    [
      'What happens at quality check?',
      'A worker inspects the piece. If something fails, delivery is locked and a rework task is created until it passes re-inspection.',
    ],
    [
      'What is the Certificate of Authenticity?',
      'A certificate issued with every finished statue, recorded against your project.',
    ],
  ],
};

const MAKING_STEPS = [
  [
    'Concept',
    'cube',
    'We work from your references with an artist to build a 3D model. You rotate it, send notes and approve the version you want.',
  ],
  [
    '3D printing',
    'box',
    'The approved model is printed in resin, in sections for large statues. Once the pose is final, changing it means printing the sculpture again.',
  ],
  ['Sanding', 'hammer', 'Seams are blended and the surface is sanded until it is smooth.'],
  ['Priming', 'layers', 'A gray or white primer goes on first, before any color.'],
  ['Painting', 'pen', 'The painter mixes colors to match your picture, then paints by hand or by spray depending on the detail. One sculpture is painted at a time, in the order they arrive.'],
  ['Assembly & QA', 'shield', 'Separate parts are joined in the assembly section, then inspected. Any failure triggers rework before delivery.'],
  ['Delivery', 'globe', 'Wrapped in bubble wrap, shipped by courier with tracking, and issued with a Certificate of Authenticity.'],
];

const COUNTRIES = [
  'Philippines',
  'United States',
  'Japan',
  'Australia',
  'Germany',
  'Singapore',
  'Canada',
  'United Arab Emirates',
  'Other',
];
