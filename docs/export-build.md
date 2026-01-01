# Export & Build

## Overview

The export system converts documents to static HTML and CSS. The build mode provides a read-only view of the exported output.

## Usage

### Exporting Documents

```typescript
import { exportToHTML, exportToCSS, exportToStatic } from '../lib/services/export-service';

// Export to HTML
const html = exportToHTML(document);

// Export to CSS
const css = exportToCSS(document);

// Export both
const { html, css } = exportToStatic(document);
```

### Build Mode

Navigate to `/build/:projectId` to view the exported output:
- HTML representation
- CSS representation
- Static output (no React, no engines)

## Implementation

### Export Service

**Location:** `src/lib/services/export-service.ts`

**Functions:**

1. **exportToHTML(document)**
   - Converts document to HTML string
   - Includes DOCTYPE, head, and body
   - Frames rendered as positioned divs

2. **exportToCSS(document)**
   - Converts document to CSS string
   - Includes base styles and frame-specific styles
   - Uses absolute positioning

3. **exportToStatic(document)**
   - Returns both HTML and CSS
   - Convenience function

### HTML Output

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Page</title>
  <style>
    /* Base styles */
  </style>
</head>
<body>
  <div class="frame frame-0" style="..."></div>
  <div class="frame frame-1" style="..."></div>
  ...
</body>
</html>
```

### CSS Output

```css
body {
  margin: 0;
  padding: 0;
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: auto;
}

.frame {
  position: absolute;
  box-sizing: border-box;
}

.frame-0 {
  left: 100px;
  top: 100px;
  width: 400px;
  height: 300px;
  background-color: #ffffff;
  border: 1px solid #cccccc;
  border-radius: 0px;
}
```

### Frame Styling

Each frame is exported with inline styles:
- Position: `left`, `top`
- Size: `width`, `height`
- Background: `background-color`
- Border: `border` (width, style, color)
- Border radius: `border-radius`

### Build Shell

**Location:** `src/app/build/build-shell.tsx`

**Features:**
- Loads project by ID
- Exports document to HTML/CSS
- Displays output in read-only view
- No engines, no interactions

## Data Flow

```
Document → Export Service → HTML/CSS Strings → Build Shell → Display
```

## Export Characteristics

### Static Output
- No JavaScript required
- No React runtime
- Pure HTML/CSS
- Works with JavaScript disabled

### Positioning
- Absolute positioning
- Canvas coordinates preserved
- Responsive considerations (future)

### Styling
- Inline styles for frames
- Base CSS for body
- No external dependencies

## Limitations

### Current Implementation

- **No Content**: Frames are empty divs
- **No Responsive**: Fixed positioning only
- **No Media Queries**: No responsive breakpoints
- **No Assets**: No image/asset handling
- **No Interactions**: Static output only

### Export Scope

- **Frames Only**: Only frame structure exported
- **No Nested Content**: No frame content
- **No Animations**: No CSS animations
- **No Scripts**: No JavaScript included

## Best Practices

1. **Test Output**: Always test exported HTML/CSS
2. **Validate**: Validate HTML/CSS output
3. **Optimize**: Consider CSS optimization
4. **Minify**: Consider minification for production

## Future Enhancements

- Frame content export
- Responsive CSS generation
- Media query support
- Asset handling (images, fonts)
- CSS optimization/minification
- HTML validation
- Export presets
- Custom export templates
- PDF export
- Image export

