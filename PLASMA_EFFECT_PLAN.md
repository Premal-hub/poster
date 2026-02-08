# Advanced Canvas Plasma Effects Implementation Plan

## Overview
Implement animated plasma background effects for the canvas editor. Plasma effects are psychedelic, flowing color patterns created using mathematical formulas (typically sine/cosine waves combined with time).

## Features to Implement

### 1. Plasma Effect Generator
- **Animated Plasma Backgrounds**: Create flowing, colorful plasma patterns
- **Color Palettes**: Predefined color schemes (neon, ocean, sunset, forest, etc.)
- **Custom Colors**: User can pick custom colors for the plasma
- **Speed Control**: Adjust animation speed
- **Complexity Control**: Adjust pattern complexity
- **Scale Control**: Adjust pattern scale/zoom

### 2. Plasma Types
- **Classic Plasma**: Traditional sine/cosine based plasma
- **Warping Plasma**: Fluid-like warping effects
- **Electric Plasma**: High-energy electric bolt patterns
- **Ripple Plasma**: Concentric ripple patterns
- **Nebula Plasma**: Cloud-like nebula patterns

### 3. Integration with Canvas Editor
- Add plasma option to background section
- Preview plasma animation
- Apply plasma as canvas background
- Export canvas with plasma background

### 4. UI Components
- Plasma preview panel
- Color palette selector
- Animation controls (play/pause, speed)
- Preset plasma styles

## Technical Implementation

### File Structure
```
components/canvas/
  ├── PlasmaGenerator.tsx    # Main plasma generator component
  ├── PlasmaCanvas.tsx        # Canvas rendering component
  └── PlasmaControls.tsx     # Control panel for plasma effects

lib/
  └── plasma-utils.ts         # Plasma calculation utilities
```

### Plasma Algorithm (pseudocode)
```
For each pixel (x, y):
  value1 = sin(x * scale + time)
  value2 = sin(y * scale + time)
  value3 = sin((x + y) * scale + time)
  value4 = sin(sqrt(x² + y²) * scale + time)
  
  combined = (value1 + value2 + value3 + value4) / 4
  color = map(combined, -1 to 1) to RGB using palette
```

### Color Mapping
- Use HSL color space for smooth transitions
- Multiple color stops in gradient
- Interpolate between palette colors

## Implementation Steps

### Step 1: Create Plasma Utilities
- `lib/plasma-utils.ts`: Core plasma calculation functions
- Color palette definitions
- Math helper functions

### Step 2: Create Plasma Canvas Component
- `components/canvas/PlasmaCanvas.tsx`: React component for rendering plasma
- Animation loop using requestAnimationFrame
- Canvas drawing logic

### Step 3: Create Plasma Generator Component
- `components/canvas/PlasmaGenerator.tsx`: Generator with controls
- Color picker integration
- Preset plasma styles

### Step 4: Integrate with Canvas Editor
- Update `CanvasEditor.tsx` to include plasma options
- Add plasma section in sidebar
- Connect controls to state

### Step 5: Add Preset Plasmas
- Neon Nights: Hot pink, cyan, purple
- Ocean Depths: Deep blues, teals
- Sunset Glow: Oranges, pinks, purples
- Forest Fantasy: Greens, browns, golds
- Electric Dreams: Bright neons

## Color Palette Format
```typescript
interface PlasmaPalette {
  name: string;
  colors: string[]; // Hex colors
  speedRange: [number, number]; // Min, max speed
  complexityRange: [number, number];
}

const presets: PlasmaPalette[] = [
  {
    name: 'Neon Nights',
    colors: ['#FF00FF', '#00FFFF', '#FF0080', '#8000FF'],
    speedRange: [0.5, 2],
    complexityRange: [0.003, 0.015]
  },
  // ... more presets
];
```

## Performance Considerations
- Use offscreen canvas for heavy rendering
- Debounce parameter changes
- Adjust resolution based on canvas size
- Pause animation when not visible

## UI Design
- Dark theme to match editor
- Live preview
- Smooth transitions
- Collapsible section
- Quick preset buttons
- Manual override options

## Success Criteria
1. Plasma effect renders smoothly (60fps)
2. User can select from multiple presets
3. User can customize colors and parameters
4. Plasma can be applied as background
5. Performance is optimized
6. Works on mobile devices

