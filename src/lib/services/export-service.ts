import type { Document } from '../types/Document';
import type { Frame } from '../types/Frame';

export function exportToHTML(document: Document): string {
  const framesHTML = document.frames
    .map((frame, index) => {
      const style = generateFrameStyle(frame);
      return `  <div class="frame frame-${index}" style="${style}"></div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Page</title>
  <style>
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
  </style>
</head>
<body>
${framesHTML}
</body>
</html>`;
}

export function exportToCSS(document: Document): string {
  const frameStyles = document.frames
    .map((frame, index) => {
      const style = generateFrameStyle(frame);
      return `.frame-${index} {\n  ${style.split('; ').join(';\n  ')};\n}`;
    })
    .join('\n\n');

  return `body {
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

${frameStyles}`;
}

export function exportToStatic(document: Document): { html: string; css: string } {
  return {
    html: exportToHTML(document),
    css: exportToCSS(document),
  };
}

function generateFrameStyle(frame: Frame): string {
  const styles: string[] = [];

  styles.push(`left: ${frame.x}px`);
  styles.push(`top: ${frame.y}px`);
  styles.push(`width: ${frame.width}px`);
  styles.push(`height: ${frame.height}px`);

  if (frame.backgroundColor) {
    styles.push(`background-color: ${frame.backgroundColor}`);
  }

  if (frame.borderColor && frame.borderWidth !== undefined) {
    styles.push(`border: ${frame.borderWidth}px solid ${frame.borderColor}`);
  }

  if (frame.borderRadius !== undefined) {
    styles.push(`border-radius: ${frame.borderRadius}px`);
  }

  return styles.join('; ');
}

