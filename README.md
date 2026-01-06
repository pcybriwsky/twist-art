# Twist - Interactive Art Piece

An interactive generative art piece built with p5.js that creates a mesmerizing grid of warping squares. The twist effect is controlled by either a Magic IMU sensor or mouse position.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   The app will automatically open at `http://localhost:3000`

## Controls

| Input | Action |
|-------|--------|
| **Mouse X** | Controls twist intensity (when no Magic device connected) |
| **Click** | Connect to Magic hardware device |
| **S** | Save canvas as PNG |
| **H** | Toggle UI elements visibility |

## Magic Hardware

This piece supports [Indistinguishable from Magic](https://indistinguishable-from-magic.com/) hardware for physical input control.

- Click anywhere on the canvas to initiate connection
- The IMU sensor orientation controls the twist amount
- If no device is found, mouse position is used as fallback

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` folder.

## Preview Production Build

```bash
npm run preview
```

## Files

```
twist-standalone/
├── index.html          # Entry point
├── src/
│   └── twist.js        # Main p5.js sketch
├── Assets/
│   ├── fonts/          # Futura font files
│   └── images/         # Image assets
├── package.json        # Dependencies
├── vite.config.js      # Build configuration
└── README.md           # This file
```

## Credits

- Built with [p5.js](https://p5js.org/)
- Hardware integration via [@indistinguishable-from-magic/magic-js](https://www.npmjs.com/package/@indistinguishable-from-magic/magic-js)
- Bundled with [Vite](https://vitejs.dev/)

