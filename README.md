# PureEraser

A sleek, client-side background removal tool built with React. Remove any color
from your images instantly—no server uploads, no API calls, complete privacy.

![PureEraser](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38BDF8)

## Features

- **100% Client-Side** — All processing happens in your browser. Your images
  never leave your device.
- **Color Picker** — Click any pixel on your image to select the target color
  for removal.
- **Auto-Sampling** — Automatically samples the top-left pixel on upload (great
  for solid backgrounds).
- **Adjustable Tolerance** — Fine-tune how strictly colors are matched with a
  simple slider.
- **Soft Edges** — Smart alpha blending creates smooth transitions instead of
  harsh cutouts.
- **Instant Preview** — See results in real-time as you adjust settings.
- **PNG Export** — Download your transparent image with one click.

## How It Works

PureEraser uses the HTML5 Canvas API to analyze each pixel in your image:

1. **Color Distance Calculation** — Computes the Euclidean distance between each
   pixel and your target color in RGB space.
2. **Tolerance Matching** — Pixels within the tolerance threshold are made
   transparent.
3. **Edge Smoothing** — Pixels near the threshold boundary get partial
   transparency for natural-looking edges.

```
distance = √[(r₁-r₂)² + (g₁-g₂)² + (b₁-b₂)²]
```

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd pure-eraser

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## Usage

1. **Upload an Image** — Click the upload area or drag and drop an image file.

2. **Select Target Color** — The app auto-samples the top-left pixel. To pick a
   different color:
   - Click the "Pick Color" button in the sidebar
   - Click any pixel on the source image

3. **Adjust Tolerance** — Use the slider to control how strictly colors are
   matched:
   - **Strict (low)** — Only exact or very similar colors are removed
   - **Loose (high)** — Broader range of similar colors are removed

4. **Export** — Click "Export PNG" to download your transparent image.

## Tech Stack

| Technology                              | Purpose                 |
| --------------------------------------- | ----------------------- |
| [React 19](https://react.dev)           | UI framework            |
| [Vite](https://vite.dev)                | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com) | Styling                 |
| [Lucide React](https://lucide.dev)      | Icons                   |
| Canvas API                              | Image processing        |

## Project Structure

```
pure-eraser/
├── src/
│   ├── App.jsx          # Main application component
│   ├── App.css          # Component styles
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles & Tailwind directives
├── public/              # Static assets
├── index.html           # HTML template
├── tailwind.config.js   # Tailwind configuration
├── postcss.config.js    # PostCSS configuration
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies & scripts
```

## Scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start development server with HMR |
| `npm run build`   | Build for production              |
| `npm run preview` | Preview production build locally  |
| `npm run lint`    | Run ESLint                        |

## Browser Support

PureEraser works in all modern browsers that support:

- HTML5 Canvas API
- ES6+ JavaScript
- CSS Grid & Flexbox

Tested on Chrome, Firefox, Safari, and Edge.

## Privacy

Your images are processed entirely in your browser. Nothing is uploaded to any
server. This makes PureEraser ideal for sensitive or private images.

## License

MIT License - feel free to use this project for personal or commercial purposes.

---

Built with React + Vite
