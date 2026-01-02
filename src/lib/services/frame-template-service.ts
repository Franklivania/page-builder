import type { FrameTemplate } from '../types/FrameTemplate';
import type { Document } from '../types/Document';
import type { Frame } from '../types/Frame';
import { generateId } from '../utils/id';
import { getNextFrameName } from '../utils/frame-naming';

const TEMPLATES: FrameTemplate[] = [
  { deviceType: 'desktop', name: 'small', width: 640, height: 480 },
  { deviceType: 'desktop', name: 'medium', width: 1024, height: 768 },
  { deviceType: 'desktop', name: 'macbook', width: 1440, height: 900 },
  { deviceType: 'desktop', name: 'desktop', width: 1920, height: 1080 },
  { deviceType: 'tablet', name: 'small', width: 768, height: 1024 },
  { deviceType: 'tablet', name: 'small-android', width: 800, height: 1280 },
  { deviceType: 'tablet', name: 'medium', width: 1024, height: 1366 },
  { deviceType: 'tablet', name: 'large', width: 1536, height: 2048 },
  { deviceType: 'tablet', name: 'large-android', width: 1600, height: 2560 },
  { deviceType: 'phone', name: 'small', width: 375, height: 667 },
  { deviceType: 'phone', name: 'small-android', width: 360, height: 640 },
  { deviceType: 'phone', name: 'medium', width: 414, height: 896 },
  { deviceType: 'phone', name: 'large', width: 428, height: 926 },
  { deviceType: 'phone', name: 'large-android', width: 412, height: 915 },
];

export function getTemplatesByDevice(deviceType: 'desktop' | 'tablet' | 'phone'): FrameTemplate[] {
  return TEMPLATES.filter((template) => template.deviceType === deviceType);
}

export function getTemplate(deviceType: string, templateName: string): FrameTemplate | null {
  const template = TEMPLATES.find(
    (t) => t.deviceType === deviceType && t.name === templateName
  );
  return template || null;
}

export function createFrameFromTemplate(template: FrameTemplate, x: number, y: number, document?: Document): Frame {
  return {
    id: generateId(),
    name: document ? getNextFrameName(document, 'frame') : 'Frame 1',
    type: 'frame',
    x,
    y,
    width: template.width,
    height: template.height,
    deviceType: template.deviceType,
    templateName: template.name,
    backgroundColor: '#ffffff',
    borderColor: '#cccccc',
    borderWidth: 1,
    borderRadius: 0,
  };
}

