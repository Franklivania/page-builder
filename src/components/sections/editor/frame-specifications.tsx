import { useMemo } from 'react';
import { getTemplatesByDevice } from '../../../lib/services/frame-template-service';
import type { FrameSpecification } from '../../../lib/types/FrameControls';
import type { FrameTemplate } from '../../../lib/types/FrameTemplate';

interface FrameSpecificationsProps {
  onSelect: (template: FrameTemplate | null) => void;
}

export default function FrameSpecifications({ onSelect }: FrameSpecificationsProps) {
  const specifications = useMemo<FrameSpecification[]>(() => {
    const desktop = getTemplatesByDevice('desktop').map((t) => ({
      deviceType: 'desktop' as const,
      name: t.name,
      width: t.width,
      height: t.height,
      label: `Desktop - ${t.width}x${t.height}`,
    }));

    const tablet = getTemplatesByDevice('tablet').map((t) => ({
      deviceType: 'tablet' as const,
      name: t.name,
      width: t.width,
      height: t.height,
      label: `Tablet - ${t.width}x${t.height}`,
    }));

    const phone = getTemplatesByDevice('phone').map((t) => ({
      deviceType: 'phone' as const,
      name: t.name,
      width: t.width,
      height: t.height,
      label: `Phone - ${t.width}x${t.height}`,
    }));

    return [...desktop, ...tablet, ...phone];
  }, []);

  const groupedSpecs = useMemo(() => {
    const groups: Record<string, FrameSpecification[]> = {
      desktop: [],
      tablet: [],
      phone: [],
    };

    specifications.forEach((spec) => {
      groups[spec.deviceType].push(spec);
    });

    return groups;
  }, [specifications]);

  const handleSelect = (spec: FrameSpecification) => {
    const template: FrameTemplate = {
      deviceType: spec.deviceType,
      name: spec.name,
      width: spec.width,
      height: spec.height,
    };
    onSelect(template);
  };

  return (
    <div role="group" aria-label="Frame Specifications" className="frame_specifications">
      <h4>Select Frame Size</h4>
      
      <div className="frame_specifications_groups">
        <div className="frame_specifications_group">
          <label>Desktop</label>
          <div className="frame_specifications_list">
            {groupedSpecs.desktop.map((spec) => (
              <button
                key={`${spec.deviceType}-${spec.name}`}
                type="button"
                onClick={() => handleSelect(spec)}
                className="frame_specification_item"
              >
                {spec.label}
              </button>
            ))}
          </div>
        </div>

        <div className="frame_specifications_group">
          <label>Tablet</label>
          <div className="frame_specifications_list">
            {groupedSpecs.tablet.map((spec) => (
              <button
                key={`${spec.deviceType}-${spec.name}`}
                type="button"
                onClick={() => handleSelect(spec)}
                className="frame_specification_item"
              >
                {spec.label}
              </button>
            ))}
          </div>
        </div>

        <div className="frame_specifications_group">
          <label>Phone</label>
          <div className="frame_specifications_list">
            {groupedSpecs.phone.map((spec) => (
              <button
                key={`${spec.deviceType}-${spec.name}`}
                type="button"
                onClick={() => handleSelect(spec)}
                className="frame_specification_item"
              >
                {spec.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(null)}
        className="frame_specification_default"
      >
        Or click canvas for default (100x100)
      </button>
    </div>
  );
}

