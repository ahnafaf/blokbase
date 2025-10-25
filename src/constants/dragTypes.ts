export const DragTypes = {
  TILE: 'tile',
  NEW_TILE: 'newTile'
} as const

export type DragType = typeof DragTypes[keyof typeof DragTypes]