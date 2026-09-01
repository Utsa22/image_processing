# Interactive Image Matrix Analyzer

An interactive web application built with HTML5, CSS3, JavaScript, and Fabric.js. This application allows users to upload images, perform spatial manipulations (rotate, zoom, adjust brightness), compute target sampling grids, and analyze pixel intensity data across various color spaces (RGB, CMYK, HSL).

## Features

- **Image Manipulation & Editing:**
  - Dynamic image loading via file input.
  - Interactive Rotation (90° step-based rotation).
  - Canvas Zooming (In / Out controls).
  - Real-time Brightness adjustment using standard image filters.
  - One-click image transformation reset.

- **Matrix Analysis & Grid Rendering:**
  - Extracts an **8x8 Matrix Grid** representing grayscale intensity samples across the image canvas.
  - Dynamic calculation of average channel intensities.
  - Automatic foreground text color adjustment (black/white) based on luminance for optimal readability inside the matrix grid.

- **Color Space Conversions:**
  - Supports display modes for **RGB**, **CMYK**, and **HSL** dynamic color space calculations.

## Tech Stack

- **Frontend:** HTML5, CSS3 (CSS Grid & Flexbox)
- **Core Scripting:** JavaScript (ES6+)
- **Canvas Library:** [Fabric.js v5.3.1](https://fabricjs.com/)

## Project Structure

```text
.
├── index.html       # Structural layout and control elements
├── style.css        # Layout styling, matrix grid design, and dark theme
└── script.js       # Core logic, Fabric.js bindings, and color conversion algorithms
