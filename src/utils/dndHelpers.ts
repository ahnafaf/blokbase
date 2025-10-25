import { Modifier } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

export function createSnapModifier(gridSize: number): Modifier {
  return ({ transform }) => {
    return {
      ...transform,
      x: Math.round(transform.x / gridSize) * gridSize,
      y: Math.round(transform.y / gridSize) * gridSize,
    };
  };
}

export function restrictToWindowEdges(): Modifier {
  return ({ transform, draggingNodeRect, windowRect }) => {
    if (!draggingNodeRect || !windowRect) {
      return transform;
    }

    const value = {
      ...transform,
    };

    // Account for header height (73px)
    const headerHeight = 73;
    
    // Ensure minimum distance from top (header height + padding)
    if (draggingNodeRect.top + transform.y < headerHeight + 20) {
      value.y = headerHeight + 20 - draggingNodeRect.top;
    }

    // Ensure doesn't go off bottom
    if (draggingNodeRect.bottom + transform.y > windowRect.height) {
      value.y = windowRect.height - draggingNodeRect.bottom;
    }

    // Ensure doesn't go off left
    if (draggingNodeRect.left + transform.x < 0) {
      value.x = -draggingNodeRect.left;
    }

    // Ensure doesn't go off right
    if (draggingNodeRect.right + transform.x > windowRect.width) {
      value.x = windowRect.width - draggingNodeRect.right;
    }

    return value;
  };
}

// Restricts tiles to the canvas boundaries
export function restrictToCanvasBounds(padding: number = 10): Modifier {
  return ({ transform, draggingNodeRect, containerNodeRect, windowRect }) => {
    if (!draggingNodeRect || !windowRect) {
      return transform;
    }

    const value = {
      ...transform,
    };

    // Account for header height
    const headerHeight = 73;
    
    // Use window boundaries if container is not available
    const bounds = containerNodeRect || windowRect;

    // Calculate boundaries with padding
    const minX = padding;
    const minY = headerHeight + padding;
    const maxX = bounds.width - draggingNodeRect.width - padding;
    const maxY = bounds.height - draggingNodeRect.height - padding;

    // Apply constraints
    if (draggingNodeRect.left + transform.x < minX) {
      value.x = minX - draggingNodeRect.left;
    } else if (draggingNodeRect.left + transform.x > maxX) {
      value.x = maxX - draggingNodeRect.left;
    }

    if (draggingNodeRect.top + transform.y < minY) {
      value.y = minY - draggingNodeRect.top;
    } else if (draggingNodeRect.top + transform.y > maxY) {
      value.y = maxY - draggingNodeRect.top;
    }

    return value;
  };
}

export interface DragData {
  id?: number;
  type: string;
  isNewTile: boolean;
  width: number;
  height: number;
  offsetX?: number;
  offsetY?: number;
}