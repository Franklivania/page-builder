# Project Storage

## Overview

The project storage system provides persistence for projects using localStorage. Each project contains a document with frames and metadata.

## Usage

### Creating Projects

```typescript
import { createProject } from '../lib/services/project-storage-service';

const project = createProject('My Project');
// Project is automatically saved
```

### Saving Projects

```typescript
import { saveProject } from '../lib/services/project-storage-service';

saveProject(project);
```

### Loading Projects

```typescript
import { loadProject } from '../lib/services/project-storage-service';

const project = loadProject(projectId);
if (project) {
  // Use project
}
```

### Listing Projects

```typescript
import { listProjects } from '../lib/services/project-storage-service';

const projects = listProjects();
// Returns array of all projects
```

### Deleting Projects

```typescript
import { deleteProject } from '../lib/services/project-storage-service';

deleteProject(projectId);
```

## Implementation

### Project Storage Service

**Location:** `src/lib/services/project-storage-service.ts`

**Storage Format:**

- **Project Key**: `page-builder:project:{id}`
- **Projects List Key**: `page-builder:projects`
- **Value**: JSON stringified Project object

### Project Structure

```typescript
interface Project {
  id: string;              // Unique identifier
  name: string;            // Project name
  document: Document;      // Document with frames
  metadata?: {
    createdAt?: number;    // Creation timestamp
    updatedAt?: number;    // Last update timestamp
  };
}
```

### Storage Operations

**Create Project:**
1. Generate unique ID
2. Create project object with default document
3. Save to localStorage
4. Add ID to projects list

**Save Project:**
1. Stringify project to JSON
2. Store in localStorage with project key
3. Update projects list if new

**Load Project:**
1. Retrieve JSON from localStorage
2. Parse JSON to Project object
3. Return project or null if not found

**Delete Project:**
1. Remove project from localStorage
2. Remove ID from projects list

**List Projects:**
1. Get projects list from localStorage
2. Load each project by ID
3. Return array of projects

### ID Generation

**Location:** `src/lib/utils/id.ts`

Uses `crypto.randomUUID()` for unique IDs:
- Cryptographically secure
- Globally unique
- No collisions

### Error Handling

- Invalid JSON: Returns null
- Missing project: Returns null
- Corrupted data: Returns null
- Storage quota exceeded: Throws error (not handled)

## Data Flow

```
Create Project → Generate ID → Save to localStorage → Add to List
Load Project → Retrieve from localStorage → Parse JSON → Return Project
```

## Limitations

### localStorage Constraints

- **Size Limit**: ~5-10MB per origin
- **Synchronous**: Blocking operations
- **Same Origin**: Only accessible from same origin
- **No Expiration**: Data persists until cleared

### Current Implementation

- **No Validation**: No schema validation
- **No Migration**: No version migration
- **No Compression**: No data compression
- **No Encryption**: Data is stored in plain text

## Best Practices

1. **Regular Saves**: Save projects frequently
2. **Error Handling**: Handle storage errors gracefully
3. **Data Validation**: Validate loaded data
4. **Backup**: Consider exporting projects for backup

## Future Enhancements

- IndexedDB for larger storage
- Remote storage (cloud sync)
- Data compression
- Schema versioning
- Data migration
- Export/import functionality
- Project templates
- Auto-save

