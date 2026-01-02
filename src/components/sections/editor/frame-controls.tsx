import { useMemo } from 'react';
import { useDocumentStore } from '../../../stores/useDocumentStore';
import { useInteractionStore } from '../../../stores/useInteractionStore';
import { UpdateFramePropertyCommand } from '../../../commands/update-frame-property-command';
import ColorSelector from './color-selector';

export default function FrameControls() {
  const selectedFrameIds = useInteractionStore((state) => state.selectedFrameIds);
  const getFrames = useDocumentStore((state) => state.getFrames);
  const executeCommand = useDocumentStore((state) => state.executeCommand);

  const selectedFrames = useMemo(() => {
    const frames = getFrames();
    return frames.filter((f) => selectedFrameIds.includes(f.id));
  }, [selectedFrameIds, getFrames]);

  if (selectedFrames.length === 0) {
    return null;
  }

  const frame = selectedFrames[0];

  return (
    <div role="group" aria-label="Frame Controls" className="frame_controls">
      <div className="frame_controls_section">
        <label>Position</label>
        <div className="frame_controls_row">
          <div className="frame_control_input">
            <label>X</label>
            <input
              type="number"
              value={frame.x}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'x', value);
                executeCommand(command);
              }}
            />
          </div>
          <div className="frame_control_input">
            <label>Y</label>
            <input
              type="number"
              value={frame.y}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'y', value);
                executeCommand(command);
              }}
            />
          </div>
        </div>
      </div>

      <div className="frame_controls_section">
        <label>Size</label>
        <div className="frame_controls_row">
          <div className="frame_control_input">
            <label>Width</label>
            <input
              type="number"
              value={frame.width}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'width', value);
                executeCommand(command);
              }}
            />
          </div>
          <div className="frame_control_input">
            <label>Height</label>
            <input
              type="number"
              value={frame.height}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'height', value);
                executeCommand(command);
              }}
            />
          </div>
        </div>
      </div>

      <div className="frame_controls_section">
        <label>Background Color</label>
        <ColorSelector
          id="background-color-picker"
          value={frame.backgroundColor || '#ffffff'}
          onChange={(color: string) => {
            const command = new UpdateFramePropertyCommand(selectedFrameIds, 'backgroundColor', color);
            executeCommand(command);
          }}
        />
      </div>

      <div className="frame_controls_section">
        <label>Border</label>
        <div className="frame_controls_row">
          <div className="frame_control_input">
            <label>Width</label>
            <input
              type="number"
              value={frame.borderWidth || 1}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'borderWidth', value);
                executeCommand(command);
              }}
            />
          </div>
          <div className="frame_control_input">
            <label>Radius</label>
            <input
              type="number"
              value={frame.borderRadius || 0}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const command = new UpdateFramePropertyCommand(selectedFrameIds, 'borderRadius', value);
                executeCommand(command);
              }}
            />
          </div>
        </div>
        <div className="frame_controls_row">
          <label>Color</label>
          <ColorSelector
            id="border-color-picker"
            value={frame.borderColor || '#cccccc'}
            onChange={(color: string) => {
              const command = new UpdateFramePropertyCommand(selectedFrameIds, 'borderColor', color);
              executeCommand(command);
            }}
          />
        </div>
      </div>
    </div>
  );
}

