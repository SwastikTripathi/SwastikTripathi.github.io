// Halka Studio: an invented yoga and pilates studio for a design demo. Prices in INR, GST included.

export const CLASSES = [
  {
    id: 'hatha', pose: 'tree', name: 'Hatha Foundations', short: 'Hatha', poseName: 'Vrikshasana, tree pose',
    level: 'All levels', mins: 60, heat: 2, color: '#ffc59a',
    line: 'Slow, held postures and a lot of attention to how you stand.',
    body: 'The class we send most beginners to. We hold each posture for five to eight breaths, use blocks and straps without embarrassment, and spend real time on feet, knees and hips. You will leave knowing how to stand on one leg without wobbling, eventually.',
    good: ['First-timers', 'Stiff desk backs', 'Balance'],
  },
  {
    id: 'vinyasa', pose: 'warrior', name: 'Vinyasa Flow', short: 'Vinyasa', poseName: 'Virabhadrasana II, warrior two',
    level: 'Some experience', mins: 60, heat: 4, color: '#ff9f86',
    line: 'Breath-linked movement that builds heat. You will sweat.',
    body: 'Sun salutations, standing sequences and a peak pose that changes every fortnight, all set to the breath. Teachers offer two or three options at every step, so a strong beginner can keep up and a regular can still be challenged.',
    good: ['Strength', 'Stamina', 'Busy minds'],
  },
  {
    id: 'pilates', pose: 'teaser', name: 'Mat Pilates', short: 'Pilates', poseName: 'The teaser',
    level: 'All levels', mins: 50, heat: 3, color: '#c9b4ff',
    line: 'Deep core, controlled, precise. Small movements that burn.',
    body: 'Classical mat work led by a physiotherapist: breathing into the ribs, a neutral spine, and the slow, exact repetitions that rebuild the muscles under your posture. Small balls, rings and bands come out most weeks.',
    good: ['Core and posture', 'Back pain', 'Runners'],
  },
  {
    id: 'yin', pose: 'float', name: 'Yin and Restore', short: 'Yin', poseName: 'Supported float',
    level: 'All levels', mins: 75, heat: 1, color: '#9fc4ff',
    line: 'Long, passive holds on bolsters. Let gravity do the work.',
    body: 'Evening classes in the Garden Room with low light, bolsters and blankets. Postures are held for three to five minutes so the deeper tissue can let go. Many people fall asleep in the last ten minutes, and that is allowed.',
    good: ['Sleep', 'Recovery days', 'Stress'],
  },
  {
    id: 'breath', pose: 'lotus', name: 'Breath and Meditation', short: 'Breath', poseName: 'Padmasana, lotus',
    level: 'All levels', mins: 45, heat: 1, color: '#ffe2a6',
    line: 'Pranayama and a sitting practice you can actually keep.',
    body: 'Twenty minutes of breathwork, from simple counted breathing to alternate nostril and humming breath, then a guided sit. Cushions and low benches are there, so you never have to force a lotus. The statue is showing off.',
    good: ['Anxiety', 'Focus', 'Morning routine'],
  },
];

export const TEACHERS = [
  { id: 'meera', name: 'Meera', role: 'Founder, Hatha and breath', years: 14, hue: ['#ffd9b8', '#e98f78'],
    bio: 'Opened Halka in her garage in 2019 with six mats. Teaches alignment like a carpenter: patiently, and with a lot of blocks.', teaches: ['hatha', 'breath'] },
  { id: 'kabir', name: 'Kabir', role: 'Vinyasa', years: 8, hue: ['#ffc6a8', '#c86b7c'],
    bio: 'A former distance runner who came to yoga for his hamstrings. His Saturday flow is the one people book on Thursday.', teaches: ['vinyasa'] },
  { id: 'tanvi', name: 'Tanvi', role: 'Pilates, physiotherapist', years: 9, hue: ['#ddd0ff', '#8f7ad6'],
    bio: 'Physiotherapist by training. She will notice your left shoulder sits higher than your right before you finish rolling out your mat.', teaches: ['pilates'] },
  { id: 'farah', name: 'Farah', role: 'Yin, restore and pre-natal', years: 11, hue: ['#cfe2ff', '#6f8fc8'],
    bio: 'Runs the evening yin classes and our pre-natal course. Her voice has been described, more than once, as a weighted blanket.', teaches: ['yin', 'hatha'] },
];

const T = (h, m) => h * 60 + m;
// [day 0 = Monday, start minutes, class id, teacher id, room, note]
export const TIMETABLE = [
  [0, T(6, 30), 'hatha', 'meera', 'Sky'], [0, T(7, 45), 'pilates', 'tanvi', 'Garden'], [0, T(9, 30), 'vinyasa', 'kabir', 'Sky'],
  [0, T(18, 0), 'vinyasa', 'kabir', 'Sky'], [0, T(19, 30), 'yin', 'farah', 'Garden'],
  [1, T(6, 30), 'vinyasa', 'kabir', 'Sky'], [1, T(7, 45), 'breath', 'meera', 'Garden'], [1, T(12, 30), 'pilates', 'tanvi', 'Sky', 'Lunch, 45 min'],
  [1, T(18, 0), 'hatha', 'farah', 'Sky'], [1, T(19, 30), 'pilates', 'tanvi', 'Sky'],
  [2, T(6, 30), 'hatha', 'meera', 'Sky'], [2, T(7, 45), 'pilates', 'tanvi', 'Garden'], [2, T(9, 30), 'breath', 'meera', 'Garden'],
  [2, T(18, 0), 'vinyasa', 'kabir', 'Sky'], [2, T(19, 30), 'yin', 'farah', 'Garden'],
  [3, T(6, 30), 'vinyasa', 'kabir', 'Sky'], [3, T(7, 45), 'hatha', 'farah', 'Garden'], [3, T(12, 30), 'pilates', 'tanvi', 'Sky', 'Lunch, 45 min'],
  [3, T(18, 0), 'pilates', 'tanvi', 'Sky'], [3, T(19, 30), 'breath', 'meera', 'Garden'],
  [4, T(6, 30), 'hatha', 'meera', 'Sky'], [4, T(7, 45), 'vinyasa', 'kabir', 'Sky'], [4, T(9, 30), 'pilates', 'tanvi', 'Garden'],
  [4, T(18, 0), 'yin', 'farah', 'Garden'], [4, T(19, 30), 'vinyasa', 'kabir', 'Sky', 'Candlelit'],
  [5, T(7, 0), 'vinyasa', 'kabir', 'Sky', '75 min'], [5, T(8, 45), 'pilates', 'tanvi', 'Sky'], [5, T(10, 15), 'hatha', 'meera', 'Garden'],
  [5, T(16, 30), 'yin', 'farah', 'Garden', 'Pre-natal'], [5, T(18, 0), 'breath', 'meera', 'Garden'],
  [6, T(7, 0), 'breath', 'meera', 'Garden'], [6, T(8, 0), 'hatha', 'farah', 'Sky', '75 min'], [6, T(9, 45), 'vinyasa', 'kabir', 'Sky'],
  [6, T(11, 0), 'yin', 'farah', 'Garden'],
];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const PLANS = [
  { id: 'trial', name: 'First class', price: { m: 0, q: 0 }, unit: 'once', note: 'Any class, any day',
    perks: ['Mat kept by the window', 'A teacher checks in before class', 'No card details asked'], cta: 'Book it' },
  { id: 'drop', name: 'Drop-in', price: { m: 800, q: 800 }, unit: 'per class', note: 'Pay at the desk by UPI',
    perks: ['Any class on the timetable', 'Mat, props and towel included', 'Cancel up to 6 hours before'], cta: 'Choose drop-in' },
  { id: 'pack', name: '10-class pack', price: { m: 6500, q: 6500 }, unit: 'valid 3 months', note: 'Works out to ₹650 a class',
    perks: ['Share with one family member', 'Freeze for up to 2 weeks', 'Book 7 days ahead'], cta: 'Choose the pack' },
  { id: 'unl', name: 'Unlimited', price: { m: 5200, q: 13900 }, unit: { m: 'per month', q: 'per quarter' }, note: { m: 'Most of our regulars are here', q: 'You save ₹1,700 against monthly' }, featured: true,
    perks: ['Every class, every day', 'Two guest passes a month', 'Book 14 days ahead', 'One free private session a quarter'], cta: 'Choose unlimited' },
];

export const FAQ = [
  ['I have never done yoga. Which class should I start with?', 'Hatha Foundations or Mat Pilates. Both are slow enough to learn the shapes properly, and the teacher will offer easier options all the way through. Tell us you are new when you book and we will put you by the window, nearer the teacher.'],
  ['What should I bring?', 'Just yourself, in clothes you can stretch in. Mats, blocks, straps, bolsters and a towel are free. There is filtered water at the desk, so a bottle is optional.'],
  ['I have a back, knee or shoulder injury. Can I still come?', 'Usually yes. Mention it in the booking form and arrive ten minutes early so your teacher can suggest changes. For anything recent or serious, Tanvi offers a one-to-one assessment first.'],
  ['Are classes safe during pregnancy?', 'Our Saturday pre-natal class is designed for it, from the second trimester. In regular classes, let the teacher know and they will adapt. Please check with your doctor before you start.'],
  ['What if I need to cancel?', 'Cancel up to six hours before class and nothing is lost. Later than that, a class is taken from your pack or counted on your membership. The free trial can be moved once.'],
  ['Do you offer private or corporate sessions?', 'Yes. Private sessions are ₹2,500 an hour at the studio. We also run weekly sessions for small offices nearby; ask at the desk.'],
];
