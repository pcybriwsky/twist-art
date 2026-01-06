/**
 * Twist - Interactive Art Piece
 * A p5.js sketch that creates a grid of warping squares controlled by IMU sensor or mouse input.
 * 
 * Controls:
 * - Click anywhere to connect Magic hardware (IMU sensor)
 * - Mouse X position controls twist when no Magic device is connected
 * - 'S' key to save canvas as PNG
 * - 'H' key to toggle UI elements
 */

import p5 from "p5";
import * as magic from "@indistinguishable-from-magic/magic-js";

new p5((p) => {
  window.p5Instance = p;

  // Color palettes
  let dayPalette = {
    name: "day",
    background: "#ffffff",
    primary: "#dc2626",
    accent1: "#dc2626",
    accent2: "#eab308",
    black: "#0a0a0a"
  };

  let nightPalette = {
    name: "night",
    background: "#1e3a5f",
    primary: "#e6e6fa",
    accent1: "#e6e6fa",
    accent2: "#e6e6fa"
  };

  let currentPalette = dayPalette;
  let reversedPalette = nightPalette;
  let textureOverlay;
  let scratchOverlay;
  let isMagic = false;

  let twist = 0; // Twist level, controls the warp intensity
  let myFont;

  /**
   * Generate a paper-like noise texture overlay
   */
  const generateNoiseTexture = () => {
    textureOverlay.loadPixels();

    for (let i = 0; i < textureOverlay.pixels.length; i += 4) {
      const x = (i / 4) % textureOverlay.width;
      const y = Math.floor((i / 4) / textureOverlay.width);

      const noise1 = p.noise(x * 0.01, y * 0.01, p.frameCount * 0.001);
      const noise2 = p.noise(x * 0.02, y * 0.02, p.frameCount * 0.0005);
      const marblePattern = Math.sin(noise1 * 10 + noise2 * 5) * 0.5 + 0.5;

      const baseIntensity = p.map(marblePattern, 0, 1, 80, 180);

      const red = Math.max(0, Math.min(255, baseIntensity + p.random(-5, 15)));
      const green = Math.max(0, Math.min(255, baseIntensity - p.random(25, 15)));
      const blue = Math.max(0, Math.min(255, baseIntensity - p.random(25, 20)));

      textureOverlay.pixels[i] = red;
      textureOverlay.pixels[i + 1] = green;
      textureOverlay.pixels[i + 2] = blue;
      textureOverlay.pixels[i + 3] = p.random(20, 40);
    }
    textureOverlay.updatePixels();
  };

  /**
   * Generate a scratch texture overlay for aged paper effect
   */
  const generateScratchTexture = () => {
    p.push();
    p.randomSeed(1);
    scratchOverlay.clear();
    scratchOverlay.strokeWeight(0.025);
    scratchOverlay.stroke(dayPalette.background);
    scratchOverlay.noFill();
    for (let i = 0; i < 45000; i++) {
      let x1 = p.random(0, p.width);
      let y1 = p.random(0, p.height);
      let x2 = x1 + p.random(-500, 500);
      let y2 = y1 + p.random(-500, 500);
      scratchOverlay.line(x1, y1, x2, y2);
      scratchOverlay.arc(x1, y1, 100, 100, 0, 180);
    }
  };

  /**
   * Connect to Magic hardware on click
   * Uses IMU sensor for orientation-based twist control
   */
  p.mousePressed = async function () {
    console.log('Mouse pressed - attempting Magic connection...');
    await magic.connect({ mesh: false, auto: true });
    console.log("Magic connected. Modules:", magic.modules);
    isMagic = true;
  };

  p.preload = function () {
    myFont = p.loadFont('./Assets/fonts/futura-pt/FuturaCyrillicMedium.ttf');
  };

  p.setup = function () {
    p.createCanvas(window.innerWidth, window.innerHeight);
    textureOverlay = p.createGraphics(window.innerWidth, window.innerHeight);
    scratchOverlay = p.createGraphics(window.innerWidth, window.innerHeight);
    console.log('Twist initialized with background:', dayPalette.background);
    generateScratchTexture();
    p.noStroke();
    p.textFont(myFont);
  };

  /**
   * Interpolate between two colors based on brightness value
   */
  function interpolateColor(brightness, nightColor, dayColor) {
    const night = p.color(nightColor);
    const day = p.color(dayColor);
    const r = p.map(brightness, 0, 1, p.red(night), p.red(day));
    const g = p.map(brightness, 0, 1, p.green(night), p.green(day));
    const b = p.map(brightness, 0, 1, p.blue(night), p.blue(day));
    const a = p.map(brightness, 0, 1, p.alpha(night), p.alpha(day));
    return p.color(r, g, b, a);
  }

  let currentColor = dayPalette.accent1;

  /**
   * Main draw loop
   * Creates an animated grid of warping quads based on Perlin noise
   */
  p.draw = function () {
    // Update twist value from Magic IMU or mouse position
    if (isMagic && magic.modules.imu) {
      let currentTwist = twist;
      twist = 0.5 * currentTwist + 0.5 * magic.modules.imu.orientation.x; // Smooth easing
    } else {
      twist = (p.mouseX - p.width / 2) / (p.width / 2); // Mouse fallback
    }

    // Set current palette colors
    currentPalette = {
      background: dayPalette.background,
      primary: dayPalette.primary,
      accent1: dayPalette.accent1,
      accent2: dayPalette.accent2,
      black: dayPalette.black
    };

    reversedPalette = {
      background: dayPalette.background,
      primary: dayPalette.primary,
      accent1: dayPalette.accent1,
      accent2: dayPalette.accent2,
      black: dayPalette.black
    };

    // Clear background
    p.background(currentPalette.background);

    // Grid and noise parameters
    let w = p.width / 50;           // Grid cell width
    let rez = 0.001;                // Noise resolution
    let twistFactor = twist;
    let maxAmount = 1200;           // Maximum displacement
    let amount = p.map(twistFactor, -1.0, 1.0, -maxAmount, maxAmount, true);
    let leeway = maxAmount / 12;    // Extra margin for edge cells
    let speedMult = 0.00020;        // Animation speed

    p.noStroke();
    currentColor = dayPalette.black;

    // Draw warped grid
    for (let i = -leeway; i < p.width + leeway; i += w) {
      for (let j = -leeway; j < p.height + leeway; j += w) {
        let gridX = Math.round((i + leeway) / w);
        let gridY = Math.round((j + leeway) / w);
        let timeOffset = p.frameCount * speedMult;

        // Checkerboard pattern - alternate colored and background cells
        if ((gridY + gridX) % 2 === 0) {
          let noiseValue = p.noise(i * rez, j * rez, timeOffset) * amount;

          // Color gradient based on noise value
          let gradientColor = p.color(dayPalette.black);
          if (noiseValue < 0) {
            gradientColor = p.lerpColor(
              p.color(dayPalette.accent1),
              p.color(dayPalette.black),
              p.map(noiseValue, -maxAmount / 2, 0, 0, 1)
            );
          } else {
            gradientColor = p.lerpColor(
              p.color(dayPalette.black),
              p.color(dayPalette.accent1),
              p.map(noiseValue, 0, maxAmount / 2, 0, 1)
            );
          }

          p.fill(gradientColor);
        } else {
          p.fill(currentPalette.background);
        }

        // Draw warped quad with noise-displaced vertices
        p.quad(
          i + (p.noise(i * rez, j * rez, timeOffset) * amount) - (amount / 2),
          j + (p.noise(i * rez + 1000, j * rez + 1000, timeOffset) * amount) - (amount / 2),

          i + w + (p.noise((i + w) * rez, j * rez, timeOffset) * amount) - (amount / 2),
          j + (p.noise((i + w) * rez + 1000, j * rez + 1000, timeOffset) * amount) - (amount / 2),

          i + w + (p.noise((i + w) * rez, (j + w) * rez, timeOffset) * amount) - (amount / 2),
          j + w + (p.noise((i + w) * rez + 1000, (j + w) * rez + 1000, timeOffset) * amount) - (amount / 2),

          i + (p.noise(i * rez, (j + w) * rez, timeOffset) * amount) - (amount / 2),
          j + w + (p.noise(i * rez + 1000, (j + w) * rez + 1000, timeOffset) * amount) - (amount / 2)
        );
      }
    }

    // Draw border frame
    p.stroke(currentPalette.background);
    let borderWidth = w * 4;
    p.strokeWeight(borderWidth);
    p.noFill();
    p.rect(0, 0, p.width, p.height);
    p.noStroke();
    p.fill(currentPalette.background);

    // Draw bottom info bar
    let bottomBarHeight = p.height / 8;
    p.rect(0, p.height - bottomBarHeight, p.width, bottomBarHeight);

    // Title text
    p.textAlign(p.LEFT, p.CENTER);
    p.fill(currentPalette.black);
    p.textSize(bottomBarHeight / 2);
    let textHeight = p.textAscent();
    p.text("T W I S T", borderWidth / 2, p.height - bottomBarHeight / 2 - textHeight / 4);

    // Decorative line
    p.stroke(currentPalette.black);
    p.strokeCap(p.SQUARE);
    p.strokeWeight(10);
    p.noFill();
    let smallTextHeight = bottomBarHeight / 10;
    p.line(
      p.width / 2,
      p.height - bottomBarHeight / 2 - smallTextHeight / 2,
      p.width - 1 * borderWidth / 2,
      p.height - bottomBarHeight / 2 - smallTextHeight / 2
    );

    // Info text
    p.noStroke();
    p.fill(currentPalette.black);
    p.textSize(smallTextHeight);
    p.textAlign(p.LEFT, p.BOTTOM);
    p.text(
      "T w i s t  t o  m a k e  t h e  a r t  w o r k ".toUpperCase(),
      p.width / 2,
      p.height - bottomBarHeight / 2 - smallTextHeight - smallTextHeight / 2
    );
    p.textAlign(p.LEFT, p.TOP);
    p.text(
      "P i e c e   2   o f   2 9   b e f o r e   I   t u r n   2 9 ".toUpperCase(),
      p.width / 2,
      p.height - bottomBarHeight / 2 + smallTextHeight - smallTextHeight / 2
    );
  };

  p.windowResized = function () {
    p.resizeCanvas(window.innerWidth, window.innerHeight);
  };

  /**
   * Save canvas as PNG with timestamp
   */
  p.saveCanvasToDownloads = function () {
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `twist-${timestamp}`;

    p.saveCanvas(filename, '.png');
    console.log(`Canvas saved as: ${filename}`);
  };

  /**
   * Keyboard controls
   */
  p.keyPressed = function () {
    if (p.key === 'h' || p.key === 'H') {
      // Toggle UI elements visibility
      const uiElements = document.querySelectorAll('#magic-button, #status');
      uiElements.forEach(element => {
        if (element) {
          element.style.display = element.style.display === 'none' ? 'block' : 'none';
        }
      });
    } else if (p.key === 's' || p.key === 'S') {
      p.saveCanvasToDownloads();
    }
  };
});

