# File Finder – Code Structure Documentation

## Overview
The extension code has been refactored into modular files for better maintainability and readability.

## JavaScript Modules (`content/`)

### `storage.js`
- Chrome storage API abstraction with localStorage fallback
- **Exports**: `storage` object with `get()` and `set()` methods
- **Responsibility**: Handles all preference persistence

### `utils.js`
- Helper functions for file parsing and classification
- **Key Functions**:
  - `parseDirectoryLinks()` - Extract file links from page
  - `extFromName()` - Get file extension
  - `classifyClassForExt()` - Get CSS class for file type
  - `createIconSVG()` - Generate SVG icons
  - `buildBreadcrumbFromUrl()` - Extract breadcrumb path
- **Responsibility**: Utilities and data processing

### `ui-builder.js`
- Core UI construction and state management
- **Key Functions**:
  - `initializeUI()` - Main initialization
  - `buildHeader()` - Create header component
  - `buildBreadcrumb()` - Create breadcrumb navigation
  - `buildControls()` - Create control buttons and dropdowns
  - `buildSearchContainer()` - Create retractable search bar
  - `buildListContainer()` - Create file list container
  - `renderItems()` - Populate file list with items
  - `updatePref()` - Update preferences and persist
  - `updateSortDirIcon()` - Update sort icon
- **State Variables**: `prefs`, `searchInput`, `searchContainer`, `sortField`, etc.
- **Responsibility**: UI creation, state management, rendering logic

### `search.js`
- Real-time search filtering functionality
- **Key Functions**:
  - `initializeSearch()` - Filter items by search term
- **Responsibility**: Search filtering logic
- **Dependencies**: Uses `listWrap` from ui-builder.js

### `init.js`
- Application entry point
- **Key Functions**:
  - `runFinder()` - Initialize extension on file:// pages
- **Responsibility**: Safe execution and initialization
- **Dependencies**: Calls `initializeUI()` from ui-builder.js

## CSS Stylesheets (`content/`)

### `theme.css`
- Theme variables and base styling
- Color palettes for light/dark themes
- Common CSS variables (transitions, gradients, shadows)
- Base container and typography

### `header.css`
- Header and breadcrumb styling
- Arrow-shaped breadcrumb navigation with clip-path
- Decorative gradient line

### `controls.css`
- Control buttons (search, theme toggle)
- Sort dropdown and direction button
- Retractable search container with animations
- Search input field styling

### `file-list.css`
- File list grid layout
- Individual file item cards
- Icon styling and type-based colors
- Hover effects and animations
- Color-coded file type icons (images, PDFs, archives, etc.)

### `responsive.css`
- Mobile layout adjustments
- Stack header on small screens
- Adjusted item sizing for mobile

## Data Flow

```
init.js (entry point)
  ├─> initializeUI() [ui-builder.js]
  │     ├─> Loads prefs [storage.js]
  │     ├─> Parses links [utils.js]
  │     ├─> Builds header [ui-builder.js]
  │     │     ├─> buildBreadcrumb()
  │     │     ├─> buildControls()
  │     │     └─> buildSearchContainer()
  │     ├─> Builds list [ui-builder.js]
  │     └─> renderItems() [ui-builder.js]
  │           ├─> parseDirectoryLinks() [utils.js]
  │           ├─> classifyClassForExt() [utils.js]
  │           └─> createIconSVG() [utils.js]
  └─> Search event listener
        └─> initializeSearch() [search.js]
```

## Adding New Features

### Example: Add a new control button
1. **UI**: Add button creation in `ui-builder.js` → `buildControls()` function
2. **Logic**: Create separate module or add to `ui-builder.js`
3. **Styling**: Add CSS to appropriate file (likely `controls.css`)
4. **State**: If needed, add to `prefs` object in `ui-builder.js`

### Example: Add a new file type color
1. Edit `file-list.css` - add new `.ff-ext-xxx` class with color scheme
2. Edit `utils.js` - add extension to `classifyClassForExt()` map

### Example: Add a new sorting option
1. Edit `ui-builder.js` - add option to sort dropdown in `buildControls()`
2. Edit `ui-builder.js` - update sort logic in `renderItems()`
3. Update `prefs` default in `initializeUI()`

## Dependencies

**Execution Order** (as defined in manifest.json):
1. `storage.js` ← No dependencies
2. `utils.js` ← No dependencies
3. `ui-builder.js` ← Requires: storage.js, utils.js
4. `search.js` ← Requires: ui-builder.js (uses `listWrap`)
5. `init.js` ← Requires: All previous modules

## Global Variables

Due to the module structure, the following are shared across files:
- `storage` object (from storage.js)
- `prefs` object (from ui-builder.js)
- `listWrap` reference (from ui-builder.js)
- `searchInput` reference (from ui-builder.js)

Consider wrapping in a namespace or using module pattern for future refactoring.

## Testing

When making changes:
1. Update CSS - reload extension and check styling
2. Update utils - verify file parsing and classification - Update UI builder - test header/list creation
4. Update search - test filtering functionality
5. Update init - ensure extension loads without errors

## Future Improvements

1. **Module Pattern**: Consider implementing ES6 modules or IIFE pattern to avoid global variables
2. **Config File**: Separate configuration (sort options, file types) into dedicated config.js
3. **Events**: Implement event emitter pattern for loose coupling
4. **Localization**: Extract UI strings to i18n module
5. **Theme Manager**: Create dedicated theme.js module for theme logic
