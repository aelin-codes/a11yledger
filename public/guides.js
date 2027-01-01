/* Human-written remediation guidance keyed by axe-core rule id. Loaded before app.js. */
window.A11Y_GUIDES = {
  'image-alt': {
    who: 'Screen reader users who cannot see the image',
    effort: 'Quick win',
    fix: [
      'If the image carries meaning, add an alt attribute that states what it shows in context — not what file it is.',
      'If it is purely decorative (a divider, background flourish, spacer), use alt="" so it is skipped.',
      'If the image is also a link, describe the destination rather than the picture.',
    ],
  },
  'color-contrast': {
    who: 'Low-vision users, including people reading in bright sunlight',
    effort: 'Design + dev',
    fix: [
      'Adjust text or background color so normal text reaches 4.5:1 and large text (24px, or 18.66px bold) reaches 3:1.',
      'Avoid opacity, light gray-on-white placeholders, and text placed over photos without a solid overlay.',
      'Check hover, focus, disabled and error states — not just the default state.',
    ],
  },
  'label': {
    who: 'Screen reader and voice-control users filling in forms',
    effort: 'Quick win',
    fix: [
      'Add a visible <label for="field-id"> that matches the input id, or wrap the input inside its label.',
      'Placeholders are not labels — they disappear when typing and are inconsistently announced.',
      'For custom widgets, add aria-label or aria-labelledby and keep the visible name in sync (WCAG 2.5.3).',
    ],
  },
  'select-name': {
    who: 'Screen reader users choosing an option',
    effort: 'Quick win',
    fix: ['Associate a visible <label> using for/id, or add aria-label / aria-labelledby to the select.'],
  },
  'input-button-name': {
    who: 'Screen reader users activating the button',
    effort: 'Quick win',
    fix: ['Give the input button a clear value, aria-label, or <label>. Prefer a native <button> with visible text.'],
  },
  'link-name': {
    who: 'Screen reader users jumping between links; voice-control users',
    effort: 'Quick win',
    fix: [
      'Make the link text describe its destination. "Read the 2026 accessibility report" beats "click here" or "read more".',
      'For icon-only links, add an aria-label or visually hidden span inside the link.',
      'If a logo links home, give the image alt text such as "Harbor & Pine home".',
    ],
  },
  'button-name': {
    who: 'Screen reader and voice-control users',
    effort: 'Quick win',
    fix: [
      'Add visible text inside the button, or an aria-label when the button is icon-only (e.g. aria-label="Close basket").',
      'Do not rely on title alone; screen readers may ignore it.',
      'Check hamburger menus, carousels, quantity steppers and modal close buttons first.',
    ],
  },
  'html-has-lang': {
    who: 'Screen reader users relying on correct pronunciation',
    effort: 'Quick win',
    fix: ['Add lang="en" (or the page\'s actual language) to the <html> element. Mark language changes inline with lang="…".'],
  },
  'document-title': {
    who: 'Screen reader and keyboard users orienting themselves',
    effort: 'Quick win',
    fix: ['Add a unique, descriptive <title> to every page. Put the page purpose first, then the site name.'],
  },
  'frame-title': {
    who: 'Screen reader users deciding whether to enter a frame',
    effort: 'Quick win',
    fix: ['Add a title attribute that describes the embedded content (e.g. title="Booking calendar"). Hide purely decorative or tracking iframes.'],
  },
  'meta-viewport': {
    who: 'Low-vision users who pinch-zoom on mobile',
    effort: 'Quick win',
    fix: ['Remove user-scalable=no and maximum-scale restrictions. Keep width=device-width, initial-scale=1.'],
  },
  'aria-dialog-name': {
    who: 'Screen reader users when a dialog opens',
    effort: 'Quick win',
    fix: ['Give the dialog role="dialog" (or alertdialog) an accessible name through aria-labelledby pointing at the visible heading, or aria-label.', 'Move focus into the dialog when it opens and return it to the trigger when it closes.'],
  },
  'aria-valid-attr-value': {
    who: 'Screen reader users relying on ARIA state',
    effort: 'Dev fix',
    fix: ['Fix the invalid ARIA attribute value or broken ID reference (aria-controls, aria-labelledby, aria-describedby).', 'Prefer native HTML semantics when they already do the job.'],
  },
  'aria-valid-attr': {
    who: 'Screen reader users relying on ARIA state',
    effort: 'Quick win',
    fix: ['Remove or correct the misspelled ARIA attribute. Valid ARIA attributes only — unknown aria-* names are ignored.'],
  },
  'aria-allowed-attr': {
    who: 'Screen reader users relying on ARIA state',
    effort: 'Dev fix',
    fix: ['Remove ARIA attributes that are not allowed on the element\'s role, or change the role so the attribute is valid.', 'Test with a screen reader after changing widget roles.'],
  },
  'aria-required-attr': {
    who: 'Screen reader users relying on ARIA state',
    effort: 'Dev fix',
    fix: ['Add the ARIA attributes required by the assigned role (e.g. aria-expanded on a button controlling a menu).', 'Consider whether a native element is simpler and more reliable.'],
  },
  'aria-prohibited-attr': {
    who: 'Screen reader users relying on ARIA state',
    effort: 'Quick win',
    fix: ['Remove aria-label / aria-labelledby from elements whose role prohibits naming (generic divs, spans, paragraphs) or give the element a role that permits a name.'],
  },
  'aria-hidden-focus': {
    who: 'Keyboard and screen reader users',
    effort: 'Dev fix',
    fix: ['Never put focusable elements inside aria-hidden="true". Either remove them from the tab order (tabindex="-1", disabled) or remove aria-hidden and hide them properly when inactive.', 'For modals, use the inert attribute on background content while the dialog is open.'],
  },
  'nested-interactive': {
    who: 'Keyboard and screen reader users',
    effort: 'Dev fix',
    fix: ['Do not nest interactive controls (for example a button inside a link, or a focusable element inside a button). Split them into sibling controls or use event delegation on a non-interactive wrapper.'],
  },
  'tabindex': {
    who: 'Keyboard users',
    effort: 'Quick win',
    fix: ['Remove positive tabindex values. Keep natural DOM order and use tabindex="0" only when a non-interactive element must be focusable.'],
  },
  'heading-order': {
    who: 'Screen reader users navigating by headings',
    effort: 'Quick win',
    fix: ['Use headings to describe structure, not for visual size. Do not skip levels (h1 → h3); style with CSS instead.'],
  },
  'page-has-heading-one': {
    who: 'Screen reader users orienting on the page',
    effort: 'Quick win',
    fix: ['Add one clear <h1> that states the page purpose. Use CSS if the design needs different sizing.'],
  },
  'landmark-one-main': {
    who: 'Screen reader users jumping to main content',
    effort: 'Quick win',
    fix: ['Wrap primary content in <main> (one per page) and keep navigation, header and footer outside it.'],
  },
  'region': {
    who: 'Screen reader users navigating by landmarks',
    effort: 'Dev fix',
    fix: ['Move stray content into a landmark: header, nav, main, aside or footer. If a custom component spans the layout, give it an appropriate role.'],
  },
  'bypass': {
    who: 'Keyboard and screen reader users',
    effort: 'Dev fix',
    fix: ['Add a "Skip to main content" link as the first focusable element and point it at the main content ID, or use proper landmarks + headings.'],
  },
  'skip-link': {
    who: 'Keyboard users',
    effort: 'Quick win',
    fix: ['Make the skip link visible when focused and ensure its target exists and receives focus.'],
  },
  'target-size': {
    who: 'Touch-screen and motor-impaired users',
    effort: 'Design + dev',
    fix: ['Increase the clickable area of small controls to at least 24×24 CSS px (44×44 is safer) or add enough spacing around them.', 'Watch close buttons, carousel dots, social icons and quantity steppers.'],
  },
  'scrollable-region-focusable': {
    who: 'Keyboard users',
    effort: 'Quick win',
    fix: ['Make scrollable containers reachable by keyboard with tabindex="0" and an accessible name/role, or remove the fixed height so content flows normally.'],
  },
  'duplicate-id-aria': {
    who: 'Screen reader users relying on ARIA relationships',
    effort: 'Dev fix',
    fix: ['IDs referenced by ARIA must be unique on the page. Rename duplicates and update aria-labelledby / aria-describedby references.'],
  },
  'duplicate-id-active': {
    who: 'Keyboard and screen reader users',
    effort: 'Quick win',
    fix: ['Make IDs on focusable elements unique. Component templates often reuse the same ID on every instance.'],
  },
  'list': {
    who: 'Screen reader users told how many items are in a group',
    effort: 'Quick win',
    fix: ['Only use <ul>/<ol> for lists. Inside them, only <li>, <script> or <template> are valid children. Use role="list" only when list styling has removed semantics.'],
  },
  'listitem': {
    who: 'Screen reader users navigating lists',
    effort: 'Quick win',
    fix: ['Place <li> elements inside a <ul>, <ol> or element with role="list". Do not use bare <li> for layout.'],
  },
  'definition-list': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Wrap <dt>/<dd> pairs in <dl>, and make sure <dl> contains only properly ordered terms and definitions (or script/template elements).'],
  },
  'form-field-multiple-labels': {
    who: 'Screen reader and voice-control users',
    effort: 'Quick win',
    fix: ['Keep one programmatic label per field. If both a <label> and aria-label exist, make them match or remove one.'],
  },
  'video-caption': {
    who: 'Deaf and hard-of-hearing users',
    effort: 'Content + dev',
    fix: ['Add synchronized captions (<track kind="captions">) to prerecorded video with audio. Auto-generated captions need human review.'],
  },
  'no-autoplay-audio': {
    who: 'Screen reader users and people in quiet environments',
    effort: 'Quick win',
    fix: ['Do not autoplay audio for more than 3 seconds, or provide a visible pause/stop control and volume control.'],
  },
  'svg-img-alt': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add role="img" and an accessible name (aria-label or <title>) to meaningful SVGs. Add aria-hidden="true" focusable="false" to decorative ones.'],
  },
  'object-alt': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Provide meaningful fallback content or a text alternative for embedded objects. Prefer native images or HTML where possible.'],
  },
  'input-image-alt': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add alt text to <input type="image"> that describes the action, e.g. alt="Search".'],
  },
  'area-alt': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add alt text to every <area> in an image map, or replace the image map with real links.'],
  },
  'th-has-data-cells': {
    who: 'Screen reader users navigating data tables',
    effort: 'Dev fix',
    fix: ['Make sure header cells are marked with <th> and data cells are associated with the correct headers. Add scope="col" or scope="row" and use simple tables where possible.'],
  },
  'td-headers-attr': {
    who: 'Screen reader users navigating data tables',
    effort: 'Dev fix',
    fix: ['Only reference cells in the same table with headers attributes, or simplify the table and use <th scope>.'],
  },
  'table-fake-caption': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Use <caption> as the table\'s first child for the table title, not a styled <td> or <p>.'],
  },
  'aria-command-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Elements with role button, link or menuitem need an accessible name. Add visible text or aria-label, or use the native element.'],
  },
  'aria-input-field-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Elements acting as inputs (combobox, textbox, listbox, slider) need an accessible name through aria-label, aria-labelledby, or a native label.'],
  },
  'aria-toggle-field-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Switch, checkbox and radio roles need an accessible name. Prefer native <input> elements where possible.'],
  },
  'aria-meter-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add an accessible name to the meter role (aria-label or aria-labelledby).'],
  },
  'aria-progressbar-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Give the progressbar an accessible name (aria-label or aria-labelledby), plus aria-valuenow/min/max.'],
  },
  'aria-tooltip-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add an accessible name to the tooltip role using aria-label or aria-labelledby.'],
  },
  'aria-treeitem-name': {
    who: 'Screen reader users',
    effort: 'Quick win',
    fix: ['Add an accessible name to each treeitem, or use nested lists with buttons as a simpler pattern.'],
  },
  'aria-text': {
    who: 'Screen reader users',
    effort: 'Dev fix',
    fix: ['Do not put role="text" on elements that contain focusable children. Remove the role or restructure the markup.'],
  },
  'empty-table-header': {
    who: 'Screen reader users navigating tables',
    effort: 'Quick win',
    fix: ['Give every <th> visible text or a visually hidden label so screen readers do not announce an empty header.'],
  },
  'frame-focusable-content': {
    who: 'Keyboard users',
    effort: 'Dev fix',
    fix: ['Frames with tabindex="-1" must not contain focusable elements. Remove tabindex="-1" or make the embedded content non-focusable.'],
  },
  'nested-interactive': {
    who: 'Keyboard and screen reader users',
    effort: 'Dev fix',
    fix: ['Do not place interactive controls inside other interactive controls. Split the click targets into siblings.'],
  },
};

window.A11Y_GUIDE_FALLBACK = {
  who: 'People using assistive technology on this page',
  effort: 'Review needed',
  fix: [
    'Inspect the highlighted element in context and reproduce the issue with a keyboard and a screen reader.',
    'Apply the rule description above, then re-scan to confirm the finding is resolved.',
    'If it is a false positive or an accepted risk, record the reason in A11yLedger so the decision is documented.',
  ],
};

window.A11Y_MANUAL_ITEMS = [
  { id: 'keyboard', title: 'Keyboard-only walkthrough', category: 'Operable', desc: 'Complete the main journey (menu, forms, checkout or booking) using only Tab, Shift+Tab, Enter, Space and arrow keys. No keyboard traps.', wcag: '2.1.1, 2.1.2' },
  { id: 'focus', title: 'Visible focus and logical order', category: 'Operable', desc: 'Move through 2–3 key pages with Tab. Focus is always visible, follows a logical reading order, and is not hidden behind sticky headers or cookie banners.', wcag: '2.4.3, 2.4.7, 2.4.11' },
  { id: 'screen-reader', title: 'Screen reader spot check', category: 'Assistive tech', desc: 'With NVDA, VoiceOver, JAWS or TalkBack, confirm page title, heading structure, landmarks, form labels and error announcements on the pages that matter most.', wcag: '1.3.1, 4.1.2, 4.1.3' },
  { id: 'zoom', title: '200% zoom and 400% reflow', category: 'Perceivable', desc: 'At 200% zoom and at a 320 CSS px viewport, content is not clipped and normal-reading content does not require two-dimensional scrolling.', wcag: '1.4.4, 1.4.10' },
  { id: 'text-spacing', title: 'Text spacing override', category: 'Perceivable', desc: 'With line height 1.5×, paragraph spacing 2×, letter spacing 0.12em and word spacing 0.16em, no text is clipped or overlaps.', wcag: '1.4.12' },
  { id: 'motion', title: 'Motion, animation and timing', category: 'Operable', desc: 'Auto-playing motion over 5 seconds can be paused or stopped. Nothing flashes more than three times per second. Time limits can be extended.', wcag: '2.2.1, 2.2.2, 2.3.1' },
  { id: 'forms', title: 'Form errors and instructions', category: 'Understandable', desc: 'Submit an empty and an invalid form. Errors are described in text, identify the field, and are announced. Labels and instructions sit near their fields.', wcag: '3.3.1, 3.3.2, 3.3.3, 3.3.7' },
  { id: 'media', title: 'Media and non-text content', category: 'Perceivable', desc: 'Meaningful images, charts and icons have useful alternatives. Prerecorded video has captions. Audio has a transcript. Decorative images are ignored.', wcag: '1.1.1, 1.2.2, 1.2.3, 1.2.5' },
  { id: 'content', title: 'Consistent help and plain language', category: 'Understandable', desc: 'Help mechanisms (chat, phone, contact) appear in the same relative order. Error messages and key instructions use plain language and avoid jargon.', wcag: '3.2.6, 3.3.8' },
  { id: 'touch', title: 'Touch targets and gestures', category: 'Operable', desc: 'On a phone, primary controls are at least 24×24 CSS px or spaced so they are not easy to mis-tap. Single-pointer alternatives exist for drag or multi-finger actions.', wcag: '2.5.7, 2.5.8' },
];
