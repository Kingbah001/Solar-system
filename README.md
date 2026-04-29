# Interactive Solar System Simulation

## Overview

A fully interactive 2D Solar System simulation built with HTML5 Canvas, CSS, and vanilla JavaScript. Features realistic orbital mechanics, planet info modals, zoom/pan, play/pause/speed controls, hover effects, Earth\\'s Moon, orbit trails, starry background, and responsive design.

## Features

- **8 Planets + Moon**: Relative sizes, colors, orbital speeds (faster closer to Sun)
- **Interactivity**: Click planets for name/description/distance; hover glow
- **Controls**: Play/pause (spacebar), speed slider (0.1x-3x), mousewheel zoom, reset btn
- **Visuals**: Glowing Sun, orbit lines, fade trails, twinkling stars
- **UX**: Responsive mobile/desktop, smooth 60fps animations

## How to Run

1. Open `index.html` in any modern browser (Chrome/Firefox recommended)
   - Or use VSCode Live Server extension
2. Interact:
   - Click planets → Info modal
   - Mouse wheel → Zoom towards cursor
   - Spacebar → Play/pause
   - Drag not needed (pan via zoom)

## Tech Stack

- HTML5 Canvas for rendering/animations
- CSS for responsive styles, starry BG, modals
- Vanilla JS - no libraries/frameworks

## Controls Reference

| Action      | Control            |
| ----------- | ------------------ |
| Play/Pause  | Spacebar / Button  |
| Speed       | Slider (0.1x - 3x) |
| Zoom        | Mouse wheel        |
| Reset View  | Button             |
| Planet Info | Click planet       |
| Close Modal | X or outside click |

## Customization

Edit `script.js`:

- `planets` array: Add/edit planet data
- Speeds, sizes for realism/tweaks

Enjoy exploring the Solar System! 🌌
