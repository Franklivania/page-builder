export type DeviceType = 'desktop' | 'tablet' | 'phone';
export type FrameType = 'frame' | 'text' | 'image';

export type Frame = {
  id: string;
  name?: string;
  type?: FrameType;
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
  zIndex?: number;
  opacity?: number;
  content?: string;
  imageUrl?: string;
  isRenaming?: boolean;
  color?: string;
};

