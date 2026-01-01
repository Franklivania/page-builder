export type DeviceType = 'desktop' | 'tablet' | 'phone';

export interface Frame {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  deviceType?: DeviceType;
  templateName?: string;
}

