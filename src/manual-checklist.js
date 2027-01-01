export const MANUAL_ITEMS = [
  {
    id: 'keyboard',
    title: 'Keyboard-only walkthrough',
    category: 'Operable',
    desc: 'Complete the main journey (menu, forms, checkout or booking) using only Tab, Shift+Tab, Enter, Space and arrow keys. No keyboard traps.',
    wcag: '2.1.1, 2.1.2',
  },
  {
    id: 'focus',
    title: 'Visible focus and logical order',
    category: 'Operable',
    desc: 'Move through 2–3 key pages with Tab. Focus is always visible, follows a logical reading order, and is not hidden behind sticky headers or cookie banners.',
    wcag: '2.4.3, 2.4.7, 2.4.11',
  },
  {
    id: 'screen-reader',
    title: 'Screen reader spot check',
    category: 'Assistive tech',
    desc: 'With NVDA, VoiceOver, JAWS or TalkBack, confirm page title, heading structure, landmarks, form labels and error announcements on the pages that matter most.',
    wcag: '1.3.1, 4.1.2, 4.1.3',
  },
  {
    id: 'zoom',
    title: '200% zoom and 400% reflow',
    category: 'Perceivable',
    desc: 'At 200% zoom and at a 320 CSS px viewport, content is not clipped and normal-reading content does not require two-dimensional scrolling.',
    wcag: '1.4.4, 1.4.10',
  },
  {
    id: 'text-spacing',
    title: 'Text spacing override',
    category: 'Perceivable',
    desc: 'With line height 1.5×, paragraph spacing 2×, letter spacing 0.12em and word spacing 0.16em, no text is clipped or overlaps.',
    wcag: '1.4.12',
  },
  {
    id: 'motion',
    title: 'Motion, animation and timing',
    category: 'Operable',
    desc: 'Auto-playing motion over 5 seconds can be paused or stopped. Nothing flashes more than three times per second. Time limits can be extended.',
    wcag: '2.2.1, 2.2.2, 2.3.1',
  },
  {
    id: 'forms',
    title: 'Form errors and instructions',
    category: 'Understandable',
    desc: 'Submit an empty and an invalid form. Errors are described in text, identify the field, and are announced. Labels and instructions sit near their fields.',
    wcag: '3.3.1, 3.3.2, 3.3.3, 3.3.7',
  },
  {
    id: 'media',
    title: 'Media and non-text content',
    category: 'Perceivable',
    desc: 'Meaningful images, charts and icons have useful alternatives. Prerecorded video has captions. Audio has a transcript. Decorative images are ignored.',
    wcag: '1.1.1, 1.2.2, 1.2.3, 1.2.5',
  },
  {
    id: 'content',
    title: 'Consistent help and plain language',
    category: 'Understandable',
    desc: 'Help mechanisms (chat, phone, contact) appear in the same relative order. Error messages and key instructions use plain language and avoid jargon.',
    wcag: '3.2.6, 3.3.8',
  },
  {
    id: 'touch',
    title: 'Touch targets and gestures',
    category: 'Operable',
    desc: 'On a phone, primary controls are at least 24×24 CSS px or spaced so they are not easy to mis-tap. Single-pointer alternatives exist for drag or multi-finger actions.',
    wcag: '2.5.7, 2.5.8',
  },
];

export const MANUAL_STATUSES = ['not_started', 'pass', 'fail', 'na'];
export const MANUAL_LABELS = { not_started: 'Not tested', pass: 'Passed', fail: 'Issue found', na: 'N/A' };
