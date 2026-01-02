import { useState, useMemo, useEffect, useRef } from 'react';
import { useProjectsStore } from '../../../stores/useProjectsStore';
import { useColorPickerStore } from '../../../stores/useColorPickerStore';
import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  saveColorToHistory,
  getColorHistory,
  type ColorValue,
} from '../../../lib/services/color-history-service';

interface ColorSelectorProps {
  value: string;
  onChange: (color: string) => void;
  id?: string;
}

export default function ColorSelector({ value, onChange, id }: ColorSelectorProps) {
  const currentProjectId = useProjectsStore((state) => state.currentProjectId);
  const openPickerId = useColorPickerStore((state) => state.openPickerId);
  const setOpenPickerId = useColorPickerStore((state) => state.setOpenPickerId);
  const [colorMode, setColorMode] = useState<'hex' | 'rgb' | 'hsl'>('hex');
  const [colorHistory, setColorHistory] = useState<ColorValue[]>([]);
  const pickerId = useRef(id || `color-picker-${Math.random().toString(36).substr(2, 9)}`);

  const showPicker = openPickerId === pickerId.current;

  const currentColor = useMemo(() => {
    const rgb = hexToRgb(value);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b, rgb.a);
    return {
      hex: value,
      rgb,
      hsl,
    };
  }, [value]);

  useEffect(() => {
    setColorHistory(getColorHistory(currentProjectId));
  }, [currentProjectId]);

  const handleColorChange = (newColor: ColorValue) => {
    onChange(newColor.hex);
    saveColorToHistory(currentProjectId, newColor);
    setColorHistory(getColorHistory(currentProjectId));
  };

  const handleRgbChange = (component: 'r' | 'g' | 'b' | 'a', val: number) => {
    const newRgb = { ...currentColor.rgb, [component]: val };
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b, newRgb.a);
    const newHsl = rgbToHsl(newRgb.r, newRgb.g, newRgb.b, newRgb.a);
    handleColorChange({ hex: newHex, rgb: newRgb, hsl: newHsl });
  };

  const handleHslChange = (component: 'h' | 's' | 'l' | 'a', val: number) => {
    const newHsl = { ...currentColor.hsl, [component]: val };
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l, newHsl.a);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b, newRgb.a);
    handleColorChange({ hex: newHex, rgb: newRgb, hsl: newHsl });
  };

  const handleHexChange = (hex: string) => {
    const normalizedHex = hex.startsWith('#') ? hex : `#${hex}`;
    if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(normalizedHex)) {
      const rgb = hexToRgb(normalizedHex);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b, rgb.a);
      handleColorChange({ hex: normalizedHex, rgb, hsl });
    } else if (hex.length <= 9) {
      onChange(hex);
    }
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hueRef = useRef<HTMLCanvasElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingHue, setIsDraggingHue] = useState(false);
  const [pickerPosition, setPickerPosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node) && 
          !(event.target as HTMLElement).closest('.color_selector_preview')) {
        setOpenPickerId(null);
      }
    };

    if (showPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showPicker, setOpenPickerId]);

  useEffect(() => {
    if (!showPicker || !previewRef.current) {
      setPickerPosition(null);
      return;
    }

    const calculatePosition = () => {
      if (!previewRef.current || !pickerRef.current) return;

      const previewRect = previewRef.current.getBoundingClientRect();
      const pickerRect = pickerRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const spacing = 8;

      const pickerWidth = pickerRect.width || 240;
      const pickerHeight = pickerRect.height || 400;

      let top = 0;
      let left = 0;

      const spaceRight = viewportWidth - previewRect.right;
      const spaceLeft = previewRect.left;

      const preferRight = spaceRight >= pickerWidth || spaceRight > spaceLeft;

      top = previewRect.top;

      if (preferRight) {
        left = previewRect.right + spacing;
      } else {
        left = previewRect.left - pickerWidth - spacing;
      }

      if (left < 0) left = spacing;
      if (left + pickerWidth > viewportWidth) left = viewportWidth - pickerWidth - spacing;
      if (top + pickerHeight > viewportHeight) top = viewportHeight - pickerHeight - spacing;
      if (top < 0) top = spacing;

      setPickerPosition({ top, left });
    };

    let resizeObserver: ResizeObserver | null = null;
    let cleanup: (() => void) | null = null;

    const timeoutId = setTimeout(() => {
      calculatePosition();

      if (pickerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          calculatePosition();
        });
        resizeObserver.observe(pickerRef.current);

        const handleResize = () => calculatePosition();
        const handleScroll = () => calculatePosition();

        window.addEventListener('resize', handleResize);
        window.addEventListener('scroll', handleScroll, true);

        cleanup = () => {
          resizeObserver?.disconnect();
          window.removeEventListener('resize', handleResize);
          window.removeEventListener('scroll', handleScroll, true);
        };
      }
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      cleanup?.();
    };
  }, [showPicker]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hueCanvas = hueRef.current;
    if (!canvas || !hueCanvas) return;

    const ctx = canvas.getContext('2d');
    const hueCtx = hueCanvas.getContext('2d');
    if (!ctx || !hueCtx) return;

    const { h } = currentColor.hsl;
    
    hueCtx.clearRect(0, 0, hueCanvas.width, hueCanvas.height);
    const hueGradient = hueCtx.createLinearGradient(0, 0, hueCanvas.width, 0);
    for (let i = 0; i <= 360; i += 1) {
      const rgb = hslToRgb(i, 100, 50, 1);
      hueGradient.addColorStop(i / 360, `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
    }
    hueCtx.fillStyle = hueGradient;
    hueCtx.fillRect(0, 0, hueCanvas.width, hueCanvas.height);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const saturationGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    const whiteRgb = hslToRgb(h, 0, 100, 1);
    const fullRgb = hslToRgb(h, 100, 50, 1);
    saturationGradient.addColorStop(0, `rgb(${whiteRgb.r}, ${whiteRgb.g}, ${whiteRgb.b})`);
    saturationGradient.addColorStop(1, `rgb(${fullRgb.r}, ${fullRgb.g}, ${fullRgb.b})`);
    ctx.fillStyle = saturationGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const lightnessGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    lightnessGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    lightnessGradient.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = lightnessGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [currentColor.hsl.h, showPicker]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = Math.min(100, Math.max(0, (x / canvas.width) * 100));
    const l = Math.min(100, Math.max(0, 100 - (y / canvas.height) * 100));
    const newHsl = { ...currentColor.hsl, s, l };
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l, newHsl.a);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b, newRgb.a);
    handleColorChange({ hex: newHex, rgb: newRgb, hsl: newHsl });
  };

  const handleHueClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = hueRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const h = Math.min(360, Math.max(0, (x / canvas.width) * 360));
    const newHsl = { ...currentColor.hsl, h };
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l, newHsl.a);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b, newRgb.a);
    handleColorChange({ hex: newHex, rgb: newRgb, hsl: newHsl });
  };

  return (
    <div className="color_selector">
      <div ref={previewRef} className="color_selector_preview">
        <div
          className="color_selector_swatch"
          style={{ backgroundColor: currentColor.hex }}
          onClick={() => setOpenPickerId(showPicker ? null : pickerId.current)}
        />
        <input
          type="text"
          value={currentColor.hex}
          onChange={(e) => {
            e.stopPropagation();
            handleHexChange(e.target.value);
          }}
          onBlur={(e) => {
            const normalizedHex = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
            if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(normalizedHex)) {
              handleHexChange(currentColor.hex);
            }
          }}
          className="color_selector_hex_input"
          onClick={(e) => {
            e.stopPropagation();
            setOpenPickerId(pickerId.current);
          }}
          onKeyDown={(e) => e.stopPropagation()}
        />
      </div>

      {showPicker && (
        <div
          ref={pickerRef}
          className="color_selector_picker"
          style={
            pickerPosition
              ? {
                  position: 'fixed',
                  top: `${pickerPosition.top}px`,
                  left: `${pickerPosition.left}px`,
                }
              : {
                  position: 'fixed',
                  top: '-9999px',
                  left: '-9999px',
                  visibility: 'hidden' as const,
                }
          }
          onClick={(e) => e.stopPropagation()}
        >
          <div className="color_selector_main">
            <div className="color_selector_canvas_container">
              <canvas
                ref={canvasRef}
                width={200}
                height={150}
                className="color_selector_canvas"
                onClick={handleCanvasClick}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onMouseMove={(e) => {
                  if (isDragging) handleCanvasClick(e);
                }}
                onMouseLeave={() => setIsDragging(false)}
              />
              <div
                className="color_selector_tracker"
                style={{
                  left: `${(currentColor.hsl.s / 100) * 200}px`,
                  top: `${(1 - currentColor.hsl.l / 100) * 150}px`,
                }}
              />
            </div>
            <div className="color_selector_hue_container">
              <canvas
                ref={hueRef}
                width={200}
                height={20}
                className="color_selector_hue"
                onClick={handleHueClick}
                onMouseDown={() => setIsDraggingHue(true)}
                onMouseUp={() => setIsDraggingHue(false)}
                onMouseMove={(e) => {
                  if (isDraggingHue) handleHueClick(e);
                }}
                onMouseLeave={() => setIsDraggingHue(false)}
              />
              <div
                className="color_selector_hue_tracker"
                style={{
                  left: `${(currentColor.hsl.h / 360) * 200}px`,
                }}
              />
            </div>
          </div>
          <div className="color_selector_mode_tabs">
            <button
              type="button"
              className={colorMode === 'hex' ? 'active' : ''}
              onClick={() => setColorMode('hex')}
            >
              Hex
            </button>
            <button
              type="button"
              className={colorMode === 'rgb' ? 'active' : ''}
              onClick={() => setColorMode('rgb')}
            >
              RGB
            </button>
            <button
              type="button"
              className={colorMode === 'hsl' ? 'active' : ''}
              onClick={() => setColorMode('hsl')}
            >
              HSL
            </button>
          </div>

          {colorMode === 'hex' && (
            <div className="color_selector_input_group">
              <label>Hex</label>
              <input
                type="text"
                value={currentColor.hex}
                onChange={(e) => {
                  e.stopPropagation();
                  handleHexChange(e.target.value);
                }}
                onBlur={(e) => {
                  const normalizedHex = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
                  if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(normalizedHex)) {
                    handleHexChange(currentColor.hex);
                  }
                }}
                placeholder="#FFFFFF"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </div>
          )}

          {colorMode === 'rgb' && (
            <div className="color_selector_input_group">
              <label>RGB</label>
              <div className="color_selector_sliders">
                <div className="color_selector_slider">
                  <label>R</label>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentColor.rgb.r}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleRgbChange('r', parseInt(e.target.value, 10));
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={currentColor.rgb.r}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleRgbChange('r', parseInt(e.target.value, 10) || 0);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>G</label>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentColor.rgb.g}
                    onChange={(e) => handleRgbChange('g', parseInt(e.target.value, 10))}
                  />
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={currentColor.rgb.g}
                    onChange={(e) => handleRgbChange('g', parseInt(e.target.value, 10) || 0)}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>B</label>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentColor.rgb.b}
                    onChange={(e) => handleRgbChange('b', parseInt(e.target.value, 10))}
                  />
                  <input
                    type="number"
                    min="0"
                    max="255"
                    value={currentColor.rgb.b}
                    onChange={(e) => handleRgbChange('b', parseInt(e.target.value, 10) || 0)}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>A</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(currentColor.rgb.a * 100)}
                    onChange={(e) => handleRgbChange('a', parseInt(e.target.value, 10) / 100)}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={Math.round(currentColor.rgb.a * 100)}
                    onChange={(e) => handleRgbChange('a', (parseInt(e.target.value, 10) || 0) / 100)}
                  />
                </div>
              </div>
            </div>
          )}

          {colorMode === 'hsl' && (
            <div className="color_selector_input_group">
              <label>HSL</label>
              <div className="color_selector_sliders">
                <div className="color_selector_slider">
                  <label>H</label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={currentColor.hsl.h}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleHslChange('h', parseInt(e.target.value, 10));
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  <input
                    type="number"
                    min="0"
                    max="360"
                    value={currentColor.hsl.h}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleHslChange('h', parseInt(e.target.value, 10) || 0);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>S</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={currentColor.hsl.s}
                    onChange={(e) => handleHslChange('s', parseInt(e.target.value, 10))}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={currentColor.hsl.s}
                    onChange={(e) => handleHslChange('s', parseInt(e.target.value, 10) || 0)}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>L</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={currentColor.hsl.l}
                    onChange={(e) => handleHslChange('l', parseInt(e.target.value, 10))}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={currentColor.hsl.l}
                    onChange={(e) => handleHslChange('l', parseInt(e.target.value, 10) || 0)}
                  />
                </div>
                <div className="color_selector_slider">
                  <label>A</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(currentColor.hsl.a * 100)}
                    onChange={(e) => handleHslChange('a', parseInt(e.target.value, 10) / 100)}
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={Math.round(currentColor.hsl.a * 100)}
                    onChange={(e) => handleHslChange('a', (parseInt(e.target.value, 10) || 0) / 100)}
                  />
                </div>
              </div>
            </div>
          )}

          {colorHistory.length > 0 && (
            <div className="color_selector_history">
              <label>Recent Colors</label>
              <div className="color_selector_swatches">
                {colorHistory.map((color, index) => (
                  <button
                    key={index}
                    type="button"
                    className="color_selector_history_swatch"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => handleColorChange(color)}
                    title={color.hex}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

