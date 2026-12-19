const PAINT_ROTATION_LIMIT = 6;

const SCULPTURES_PER_PERSON_PER_MONTH = 5;

const PAINT_STEPS = ['Waiting', 'Priming', 'Painting', 'Drying', 'Done'];

const PAINT_NEXT_LABEL = {
  Waiting: 'Start priming',
  Priming: 'Start painting',
  Painting: 'Set to drying',
  Drying: 'Mark as painted',
};

const PAINT_QUEUE = [
  {
    pid: 'PRJ-005',
    part: 'Piece 1 of 2',
    arrived: 'Oct 1',
    method: 'Hand',
    primer: 'Gray',
    step: 'Painting',
    note: 'Match the yellow and blue suit to the customer photo.',
  },
  {
    pid: 'PRJ-005',
    part: 'Piece 2 of 2',
    arrived: 'Oct 1',
    method: 'Hand',
    primer: 'Gray',
    step: 'Drying',
    note: 'Claws are masked. Remove the tape once the paint is dry.',
  },
  {
    pid: 'PRJ-004',
    part: 'Touch-up after QA',
    arrived: 'Oct 6',
    method: 'Hand',
    primer: 'White',
    step: 'Waiting',
    note: 'Repaint the left shoulder joint after the crack repair.',
  },
  {
    pid: 'PRJ-003',
    part: 'Base and cape',
    arrived: 'Oct 7',
    method: 'Spray',
    primer: 'Gray',
    step: 'Waiting',
    note: 'Large flat areas, so spray painting works best.',
  },
];

const STUDIO_ROLES = [
  {
    name: 'Owner',
    icon: 'user',
    duties: ['Manages the 3D designs', 'Sets the costs and issues quotations', 'Handles payments', 'Looks after customer relations'],
  },
  {
    name: 'Warehouse team',
    icon: 'box',
    duties: ['Runs production: 3D printing, sanding and assembly', 'Stores the finished sculptures', 'Packs them in bubble wrap and delivers them'],
  },
  {
    name: 'Painting worker',
    icon: 'pen',
    duties: ['Primes each sculpture with gray or white primer', 'Mixes and blends the colors to match the customer picture', 'Paints by hand or spray, one sculpture at a time'],
  },
  {
    name: 'Supplier',
    icon: 'layers',
    duties: ['Supplies the materials needed for production', 'Delivers directly to the studio', 'A late delivery can delay production'],
  },
  {
    name: 'Customer',
    icon: 'users',
    duties: ['Gives the reference image', 'Says how many sculptures they want', 'Says what size they want (3 feet or taller)'],
  },
];

const SCULPTURE_PARTS = [
  { pid: 'PRJ-001', parts: [['Torso', 'Printed'], ['Arms', 'Printed'], ['Cape panel', 'Waiting for resin']], late: true },
  { pid: 'PRJ-003', parts: [['Body', 'Printing'], ['Hair', 'Printing'], ['Base', 'Printed']], late: false },
  { pid: 'PRJ-005', parts: [['Body', 'Painting'], ['Claws', 'Drying'], ['Base', 'Painted']], late: false },
];

const PACKING_STEPS = [
  'All parts received and joined in the assembly section',
  'Final quality check passed',
  'Wrapped in bubble wrap',
  'Stored until the courier collects it',
];
