export type ToolType = 'frame' | 'text' | 'image' | null;

export type AlignmentType = 'left' | 'center' | 'right' | 'justify';
export type VerticalAlignmentType = 'top' | 'middle' | 'bottom';
export type PositionType = 'absolute' | 'relative' | 'fixed' | 'sticky';
export type DisplayType = 'block' | 'inline' | 'inline-block' | 'flex' | 'grid' | 'none';

export interface PositionControls {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;
  position?: PositionType;
}

export interface BorderControls {
  borderWidth: number;
  borderColor: string;
  borderStyle: 'solid' | 'dashed' | 'dotted' | 'double' | 'none';
  borderRadius: number;
  borderTopLeftRadius?: number;
  borderTopRightRadius?: number;
  borderBottomLeftRadius?: number;
  borderBottomRightRadius?: number;
}

export interface ColorControls {
  backgroundColor: string;
  color?: string;
  opacity: number;
}

export interface ShadowControls {
  boxShadow?: string;
  textShadow?: string;
}

export interface TransformControls {
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  skewX?: number;
  skewY?: number;
  translateX?: number;
  translateY?: number;
}

export interface SpacingControls {
  padding?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
    all?: number;
  };
  margin?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
    all?: number;
  };
}

export interface TextControls {
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number | string;
  fontStyle?: 'normal' | 'italic' | 'oblique';
  lineHeight?: number | string;
  letterSpacing?: number;
  textAlign?: AlignmentType;
  textDecoration?: 'none' | 'underline' | 'overline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  verticalAlign?: VerticalAlignmentType;
  wordWrap?: 'normal' | 'break-word' | 'break-all';
  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
  textOverflow?: 'clip' | 'ellipsis';
}

export interface ImageControls {
  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down';
  objectPosition?: string;
  filter?: string;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blur?: number;
}

export interface FrameControls {
  name: string;
  position: PositionControls;
  border: BorderControls;
  color: ColorControls;
  shadow?: ShadowControls;
  transform?: TransformControls;
  spacing?: SpacingControls;
  text?: TextControls;
  image?: ImageControls;
  display?: DisplayType;
  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
  cursor?: string;
  pointerEvents?: 'auto' | 'none';
}

export interface FrameSpecification {
  deviceType: 'desktop' | 'tablet' | 'phone';
  name: string;
  width: number;
  height: number;
  label: string;
}

