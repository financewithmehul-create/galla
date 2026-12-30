---
version: beta
name: Shop street
description: A design system for a creator payments brand. "Galla" is the cash till on an Indian shop counter, so every page you sell from is a small shop - a painted signboard, a striped awning and a shutter that rolls up.

colors:
  ink: "#07402F"       # all text, dark signs, footer
  green: "#0B5A43"     # shutters, links, the "how it works" band
  red: "#CF2F17"       # signboards and the main action
  marigold: "#FFCF4D"  # money and the front wall
  pink: "#F3C0C5"      # the buyer's access
  sky: "#C6D9E7"       # the shelf; matches the product photos' backdrop
  desk: "#E9F0F5"      # quiet ground
  white: "#FFFFFF"

typography:
  sign: "Shrikhand"    # h1, h2, signboards, step numbers
  text: "Mukta 400, 600, 700, 800"
  h1: "clamp(2.7rem, 6.1vw, 5.6rem)"
  h2: "clamp(2rem, 4.2vw, 3.7rem)"
  h3: "1.5rem / 700"
  body: "1.125rem / 1.55"

rounded: { boards: "6px", controls: "14px", glass-notes: "16px" }
---

## Overview
The home page is a walk down a street: your own shopfront, twelve neighbours, a shelf of
things to sell, a wall of examples, the till, and one last shutter that goes up.

## Signs
Shrikhand is the sign painter's hand. Use it for headings and signboards only, never for
prices or reading text. Red boards have a marigold keyline and a dark painted drop shade;
nothing else on the page gets a text shadow.

## Shutters
The shutter is the one signature motion. It rolls up when the page opens, drops and rises
when the shop changes, opens the street in sequence and opens the closing photo. Each
happens once or in answer to the visitor. Reduced-motion users see everything open.

## Glass
Buttons, chips, the header and notes over photos are frosted glass: red for the main
action, green when selected or hovered, clear for the rest. Values are the `--glass-*`
variables at the top of css/styles.css. Boards, receipts and shutters stay solid.

## Colour roles
Marigold is the seller's money. Pink is what the buyer gets. Keep that on receipts,
messages and price tags.

## Layout
Left aligned, 1360px maximum. The shopfront has three bays, two at 1024px and one at 640px.
The street is two rows with one open shop in each; at 1024px it becomes a looping carousel
with a pause button. The shelf scrolls sideways at 1024px. Most two-column sections stack at 860px.

## Imagery
Creators are photographed on flat yellow, pink or pale blue. Products are paper models on
pale blue. Product screens are drawn in HTML, so they stay sharp and can be translated.
Never present a generated portrait as a real customer. Only use artwork you own or have
a licence for.

## Do
- Name buttons by what happens: "Pay", "Create your page".
- Label sample figures as samples.

## Don't
- No invented customer numbers or testimonials.
- No app store badges until there is an app.
