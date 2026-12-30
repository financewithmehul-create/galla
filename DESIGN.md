---
version: alpha
name: Bill book
description: A design system for a creator payments brand, drawn from the triplicate bill book. White, yellow and pink copies on a pale blue desk, written in ballpoint blue. One typeface, square-ish paper shapes, and one memorable moment - the slip that tears off when it is paid.

colors:
  ink: "#18206F"        # all text, dark panels
  ballpoint: "#2B3FE0"  # actions, links, focus
  desk: "#E8ECF9"       # page ground
  white-copy: "#FFFFFF" # what the buyer sees before paying
  yellow-copy: "#FFE27A" # the creator's record: money, fees
  pink-copy: "#FFBCD0"  # the buyer's access: passes, joining

typography:
  family: "Anek Latin, variable width 75-125, weight 100-800"
  display: { size: "clamp(2.9rem, 6.4vw, 5.5rem)", width: 80, weight: 750, lineHeight: 0.94 }
  heading: { size: "clamp(2.1rem, 4vw, 3.4rem)", width: 84, weight: 700, lineHeight: 1 }
  title: { size: "1.5rem", width: 90, weight: 650, lineHeight: 1.15 }
  body: { size: "1.125rem", width: 100, weight: 400, lineHeight: 1.55 }
  small: { size: "1rem", width: 100, weight: 450, lineHeight: 1.45 }

rounded: { paper: "4px", control: "14px" }
spacing: { 1: "8px", 2: "16px", 3: "24px", 4: "40px", 5: "64px", 6: "112px" }
---

## Overview
Every sale has three copies: the page a buyer pays on, the creator's record, and the
buyer's pass. Colour always tells you whose copy you are looking at.

## Colors
- White is the offer. Yellow is the creator's money. Pink is the buyer's access.
- Never use yellow or pink only as decoration.
- Ink replaces black everywhere. Ballpoint is reserved for things you can press.

## Typography
One family. Contrast comes from width and weight: narrow and heavy for headings,
normal width for reading. Sentence case everywhere. Prices use tabular figures.

## Layout
Left aligned, 1280px maximum. Two columns collapse to one below 860px;
the hero does at 700px, and the creator wall becomes a carousel at 1024px.
The hero is a studio photo whose backdrop colour fills the whole section.
Full-width colour bands separate the page; sections do not sit inside cards.

## Shapes
Slips have a perforated bottom edge. Example pages are tickets with a coloured price stub.
Paper corners are 4px, controls 14px. Slips and glass cast a soft shadow; nothing else does.

## Glass
Buttons, chips, the header and floating panels are frosted glass: tinted blue for the main
action, ink when selected, clear for everything else. Slips stay solid paper.
All values are the `--glass-*` variables at the top of css/styles.css.

## Imagery
Creators are photographed on flat yellow, pink or pale blue paper, in navy and white.
Products are paper models on pale blue. Example pages use natural, lived-in photos.
Never present a generated portrait as a real customer.

## Motion
One moment: paying tears off the white slip and reveals the other two copies.
The hero shows each product type once and then stops. The creator carousel loops on small
screens and has a pause button. Reduced-motion users get none of this automatically.

## Do
- Name buttons by what happens: "Pay", "Create your page".
- Show real product behaviour instead of describing it.

## Don't
- No neon glows, decorative blobs or emoji labels.
- No invented customer numbers or testimonials.
