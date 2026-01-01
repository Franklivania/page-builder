# Frame Templates

## Overview

Frame templates provide predefined device presets for common screen sizes. Templates ensure consistency and make it easy to create frames for different device types.

## Usage

### Available Templates

#### Desktop Templates
- `small`: 640x480
- `medium`: 1024x768
- `macbook`: 1440x900
- `desktop`: 1920x1080

#### Tablet Templates
- `small`: 768x1024
- `small-android`: 800x1280
- `medium`: 1024x1366
- `large`: 1536x2048
- `large-android`: 1600x2560

#### Phone Templates
- `small`: 375x667
- `small-android`: 360x640
- `medium`: 414x896
- `large`: 428x926
- `large-android`: 412x915

### Getting Templates

```typescript
import { getTemplatesByDevice, getTemplate, createFrameFromTemplate } from '../lib/services/frame-template-service';

// Get all templates for a device type
const desktopTemplates = getTemplatesByDevice('desktop');

// Get specific template
const template = getTemplate('desktop', 'macbook');

// Create frame from template
const frame = createFrameFromTemplate(template, 100, 100);
```

### Creating Frames from Templates

```typescript
import { CreateFrameCommand } from '../commands/create-frame-command';
import { getTemplate } from '../lib/services/frame-template-service';

const template = getTemplate('desktop', 'macbook');
if (template) {
  const command = new CreateFrameCommand({
    x: 100,
    y: 100,
    template: template
  });
  
  useDocumentStore.getState().executeCommand(command);
}
```

## Implementation

### FrameTemplate Type

**Location:** `src/lib/types/FrameTemplate.ts`

```typescript
export interface FrameTemplate {
  deviceType: DeviceType; // 'desktop' | 'tablet' | 'phone'
  name: string;
  width: number;
  height: number;
}
```

### Frame Template Service

**Location:** `src/lib/services/frame-template-service.ts`

**Functions:**

1. **getTemplatesByDevice(deviceType)**
   - Returns all templates for a specific device type
   - Returns: `FrameTemplate[]`

2. **getTemplate(deviceType, templateName)**
   - Returns a specific template by device type and name
   - Returns: `FrameTemplate | null`

3. **createFrameFromTemplate(template, x, y)**
   - Creates a Frame instance from a template
   - Sets default styling (white background, gray border)
   - Preserves `deviceType` and `templateName` metadata
   - Returns: `Frame`

### Template Storage

Templates are defined as a constant array in the service file. They are:
- Read-only (not modifiable at runtime)
- Statically defined
- Available immediately (no loading required)

### Frame Metadata

Frames created from templates retain:
- `deviceType`: The device type of the template
- `templateName`: The name of the template used

This metadata is useful for:
- Filtering frames by device type
- Identifying which template was used
- Export/rendering optimizations

## Data Flow

```
Template Service → CreateFrameCommand → Document Store → Frame with Metadata
```

## Best Practices

1. **Use Templates**: Always use templates for device-specific frames
2. **Consistent Sizing**: Templates ensure consistent frame sizes across projects
3. **Metadata Preservation**: Don't modify `deviceType` or `templateName` after creation
4. **Custom Frames**: Use custom frames only when templates don't fit your needs

## Future Enhancements

- Custom template creation
- Template import/export
- Template categories/tags
- Template preview thumbnails

