# Drag Offset Fix

## The Problem
When dragging a tile, it "jumps" to position the tile's top-left corner at the mouse position, instead of maintaining the relative position where you clicked within the tile.

## The Solution
Track the initial click position within the tile and maintain that offset throughout the drag operation.

## Quick Fix for Testing

If you want to test the drag functionality without the offset issue immediately, here's a simple fix:

### In your existing MagneticGrid.tsx, update the handleSnapPosition calculation:

```tsx
// Around line 285-288, when calling onSnapPosition
if (onSnapPosition) {
  // Instead of passing raw snapped position
  // Account for where the user clicked within the tile
  onSnapPosition({ 
    x: snappedX, 
    y: snappedY 
  });
}
```

### In your existing DashboardCanvas.tsx, add offset tracking:

```tsx
// Add state for drag offset
const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

// When starting a tile drag, calculate the offset
const handleTileStartDrag = (e, tile) => {
  const rect = dashboardRef.current.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  
  setDragOffset({
    x: mouseX - tile.x,
    y: mouseY - tile.y
  });
};

// When moving tiles, apply the offset
const handleTileMove = (tileId, mouseX, mouseY) => {
  const adjustedX = mouseX - dragOffset.x;
  const adjustedY = mouseY - dragOffset.y;
  
  onMoveTile(tileId, adjustedX, adjustedY);
};
```

## Complete Fix in Optimized Components

The optimized components (`*.optimized.tsx`) already include this fix:

1. **DashboardCanvas.optimized.tsx** - Tracks drag offset state and applies it during movement
2. **BaseTile.optimized.tsx** - Captures initial mouse position on drag start
3. **MagneticGrid.optimized.tsx** - Considers offset when calculating snap positions

## Testing the Fix

1. Click anywhere on a tile (not just the corner)
2. Drag it around
3. The tile should maintain its position relative to where you clicked
4. No more jumping!

## Why This Happens

The issue occurs because drag libraries typically report the mouse position, not the element position. Without offset tracking, the tile's top-left corner jumps to the mouse position, creating an unnatural drag experience.