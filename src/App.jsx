import { useState, useEffect } from 'react'
import ProposalMachine from './components/ProposalMachine'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  rectIntersection,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core'
import { createSnapModifier, restrictToCanvasBounds } from './utils/dndHelpers'
import './App.css'

function App() {
  const [activeId, setActiveId] = useState(null)
  const [activeTile, setActiveTile] = useState(null)
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 })
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start dragging
      },
    })
  )

  // Track pointer position during drag
  useEffect(() => {
    if (!activeId) return

    const handlePointerMove = (e) => {
      setPointerPosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('mousemove', handlePointerMove)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('mousemove', handlePointerMove)
    }
  }, [activeId])
  
  const modifiers = [
    // Only apply modifiers to the final drop position, not during drag
  ]
  
  const handleDragStart = (event) => {
    setActiveId(event.active.id)
    setActiveTile(event.active.data.current)
    
    // Set initial pointer position
    const activatorEvent = event.activatorEvent
    if (activatorEvent) {
      setPointerPosition({
        x: activatorEvent.clientX || 0,
        y: activatorEvent.clientY || 0
      })
    }
  }
  
  const handleDragEnd = (event) => {
    const { active, over } = event
    
    setActiveId(null)
    setActiveTile(null)
    
    // Pass the event to ProposalMachine's handler if it exists
    if (window.__proposalMachineDragEndHandler) {
      window.__proposalMachineDragEndHandler(event)
    }
  }
  
  const handleDragCancel = () => {
    setActiveId(null)
    setActiveTile(null)
  }

  return (
    <DndContext
      sensors={sensors}
      modifiers={modifiers}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <ProposalMachine
        activeId={activeId}
        onDragEnd={handleDragEnd}
      />
      
      <DragOverlay
        dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}
        style={{
          cursor: 'grabbing',
          zIndex: 9999,
          position: 'fixed',
          pointerEvents: 'none',
          left: 0,
          top: 0,
          transform: activeId ? `translate3d(${pointerPosition.x}px, ${pointerPosition.y}px, 0)` : undefined,
        }}
      >
        {activeId && activeTile ? (
          <div
            className="bg-white rounded-lg shadow-2xl border-2 border-blue-500 opacity-90"
            style={{
              width: activeTile.width || 360,
              height: activeTile.height || 260,
              padding: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'grabbing',
              transform: 'translate(-50%, -50%)', // Center on cursor
            }}
          >
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-800">
                {activeTile.name || activeTile.type || 'Tile'}
              </div>
              {activeTile.category && (
                <div className="text-sm text-gray-600 mt-1">
                  {activeTile.category}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default App
