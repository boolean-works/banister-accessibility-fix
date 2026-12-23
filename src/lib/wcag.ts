/**
 * WCAG 2.2 success criteria at levels A and AA (55; 4.1.1 Parsing was removed in 2.2).
 * Names from https://www.w3.org/TR/WCAG22/. Plain-English lines are ours.
 */
export type Level = "A" | "AA"
export interface Criterion { id: string; name: string; level: Level; plain: string; new22?: boolean }

export const CRITERIA: Criterion[] = [
  { id: "1.1.1", name: "Non-text Content", level: "A", plain: "Images, icons and buttons that are pictures need a text alternative that says what they show or do." },
  { id: "1.2.1", name: "Audio-only and Video-only (Prerecorded)", level: "A", plain: "Audio-only or silent video needs a transcript or text description." },
  { id: "1.2.2", name: "Captions (Prerecorded)", level: "A", plain: "Videos with speech need captions." },
  { id: "1.2.3", name: "Audio Description or Media Alternative (Prerecorded)", level: "A", plain: "What happens on screen in a video must be available as audio description or text." },
  { id: "1.3.1", name: "Info and Relationships", level: "A", plain: "Headings, lists, tables and form labels must be marked up as such, not just styled to look that way." },
  { id: "1.3.2", name: "Meaningful Sequence", level: "A", plain: "The reading order in the code must make sense when styles are removed." },
  { id: "1.3.3", name: "Sensory Characteristics", level: "A", plain: "Instructions can't rely only on shape, position or colour (\"click the round button on the right\")." },
  { id: "1.4.1", name: "Use of Color", level: "A", plain: "Colour can't be the only way to show something, like an error or a link." },
  { id: "1.4.2", name: "Audio Control", level: "A", plain: "Sound that plays by itself for more than 3 seconds needs a way to stop it." },
  { id: "2.1.1", name: "Keyboard", level: "A", plain: "Everything you can do with a mouse must work with a keyboard alone." },
  { id: "2.1.2", name: "No Keyboard Trap", level: "A", plain: "Keyboard focus must never get stuck inside a widget." },
  { id: "2.1.4", name: "Character Key Shortcuts", level: "A", plain: "Single-key shortcuts must be possible to turn off or remap." },
  { id: "2.2.1", name: "Timing Adjustable", level: "A", plain: "Time limits must be adjustable or extendable." },
  { id: "2.2.2", name: "Pause, Stop, Hide", level: "A", plain: "Carousels and anything that moves for more than 5 seconds need a pause button." },
  { id: "2.3.1", name: "Three Flashes or Below Threshold", level: "A", plain: "Nothing may flash more than three times a second." },
  { id: "2.4.1", name: "Bypass Blocks", level: "A", plain: "Keyboard users need a way to skip repeated navigation, like a skip link or landmarks." },
  { id: "2.4.2", name: "Page Titled", level: "A", plain: "Every page needs a title that says what it is." },
  { id: "2.4.3", name: "Focus Order", level: "A", plain: "Tabbing through the page must follow a sensible order." },
  { id: "2.4.4", name: "Link Purpose (In Context)", level: "A", plain: "It must be clear where each link goes, from its text or the sentence around it." },
  { id: "2.5.1", name: "Pointer Gestures", level: "A", plain: "Pinch, swipe or multi-finger gestures need a single-tap alternative." },
  { id: "2.5.2", name: "Pointer Cancellation", level: "A", plain: "Actions should fire on release, so a slip of the finger can be cancelled." },
  { id: "2.5.3", name: "Label in Name", level: "A", plain: "A control's accessible name must contain the words shown on it, so voice users can say what they see." },
  { id: "2.5.4", name: "Motion Actuation", level: "A", plain: "Shake or tilt features need a button alternative." },
  { id: "3.1.1", name: "Language of Page", level: "A", plain: "The page must say what language it's in, so screen readers pronounce it correctly." },
  { id: "3.2.1", name: "On Focus", level: "A", plain: "Moving focus onto something must not change the page or open a new one." },
  { id: "3.2.2", name: "On Input", level: "A", plain: "Changing a field must not submit a form or jump somewhere unexpectedly." },
  { id: "3.2.6", name: "Consistent Help", level: "A", plain: "Help options (phone, chat, contact page) must appear in the same place on every page.", new22: true },
  { id: "3.3.1", name: "Error Identification", level: "A", plain: "Form errors must be described in text, not only shown in red." },
  { id: "3.3.2", name: "Labels or Instructions", level: "A", plain: "Form fields need visible labels or instructions." },
  { id: "3.3.7", name: "Redundant Entry", level: "A", plain: "Don't make people type the same information twice in one process.", new22: true },
  { id: "4.1.2", name: "Name, Role, Value", level: "A", plain: "Custom controls must tell assistive technology what they are, what they're called and what state they're in." },
  { id: "1.2.4", name: "Captions (Live)", level: "AA", plain: "Live video with speech needs captions." },
  { id: "1.2.5", name: "Audio Description (Prerecorded)", level: "AA", plain: "Prerecorded video needs audio description of what's on screen." },
  { id: "1.3.4", name: "Orientation", level: "AA", plain: "The site must work in both portrait and landscape." },
  { id: "1.3.5", name: "Identify Input Purpose", level: "AA", plain: "Fields for personal details (name, email, phone) need the right autocomplete value." },
  { id: "1.4.3", name: "Contrast (Minimum)", level: "AA", plain: "Text needs a contrast ratio of at least 4.5:1 with its background (3:1 for large text)." },
  { id: "1.4.4", name: "Resize Text", level: "AA", plain: "Text must still work when zoomed to 200%." },
  { id: "1.4.5", name: "Images of Text", level: "AA", plain: "Use real text, not pictures of text." },
  { id: "1.4.10", name: "Reflow", level: "AA", plain: "The page must work at 320px wide without scrolling sideways." },
  { id: "1.4.11", name: "Non-text Contrast", level: "AA", plain: "Borders of fields, icons and focus rings need 3:1 contrast." },
  { id: "1.4.12", name: "Text Spacing", level: "AA", plain: "Content must survive users increasing line and letter spacing." },
  { id: "1.4.13", name: "Content on Hover or Focus", level: "AA", plain: "Tooltips and pop-ups on hover must be dismissible, hoverable and stay until dismissed." },
  { id: "2.4.5", name: "Multiple Ways", level: "AA", plain: "There must be more than one way to find a page (menu, search, sitemap)." },
  { id: "2.4.6", name: "Headings and Labels", level: "AA", plain: "Headings and labels must describe their topic or purpose." },
  { id: "2.4.7", name: "Focus Visible", level: "AA", plain: "Keyboard users must be able to see where focus is." },
  { id: "2.4.11", name: "Focus Not Obscured (Minimum)", level: "AA", plain: "Sticky headers or banners must not completely hide the focused element.", new22: true },
  { id: "2.5.7", name: "Dragging Movements", level: "AA", plain: "Anything done by dragging needs a single-pointer alternative.", new22: true },
  { id: "2.5.8", name: "Target Size (Minimum)", level: "AA", plain: "Tap targets need to be at least 24 by 24 CSS pixels, or have enough space around them.", new22: true },
  { id: "3.1.2", name: "Language of Parts", level: "AA", plain: "Passages in another language must be marked with their language." },
  { id: "3.2.3", name: "Consistent Navigation", level: "AA", plain: "Navigation must be in the same order on every page." },
  { id: "3.2.4", name: "Consistent Identification", level: "AA", plain: "Things that do the same job must be labelled the same way across pages." },
  { id: "3.3.3", name: "Error Suggestion", level: "AA", plain: "When an error is detected, suggest how to fix it." },
  { id: "3.3.4", name: "Error Prevention (Legal, Financial, Data)", level: "AA", plain: "Bookings, payments and legal submissions must be reversible, checked or confirmed." },
  { id: "3.3.8", name: "Accessible Authentication (Minimum)", level: "AA", plain: "Logging in must not depend on solving a puzzle or remembering something, unless there's an alternative.", new22: true },
  { id: "4.1.3", name: "Status Messages", level: "AA", plain: "Messages like \"added to basket\" must be announced to screen readers without moving focus." },
]

export const criterion = (id: string) => CRITERIA.find((c) => c.id === id)

/** axe tag "wcag1410" -> "1.4.10"; returns null for non-SC tags like "wcag2aa". */
export function scFromTag(tag: string): string | null {
  const m = tag.match(/^wcag(\d)(\d)(\d{1,2})$/)
  return m ? `${m[1]}.${m[2]}.${m[3]}` : null
}

export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
