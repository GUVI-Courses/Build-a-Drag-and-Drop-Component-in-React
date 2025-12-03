import React, { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'


// Utility functions
const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  return result
}

const moveItem = (sourceList, destList, sourceIndex, destIndex) => {
  const sourceClone = Array.from(sourceList)
  const destClone = Array.from(destList)
  const [moved] = sourceClone.splice(sourceIndex, 1)
  destClone.splice(destIndex, 0, moved)
  return [sourceClone, destClone]
}

// Kanban Example
function KanbanExample() {
  const [columns, setColumns] = useState({
    todo: { id: 'todo', title: 'To Do', items: [{ id: '1', content: 'Buy groceries' }, { id: '2', content: 'Write blog' }] },
    progress: { id: 'progress', title: 'In Progress', items: [{ id: '3', content: 'Learn DnD' }] },
    done: { id: 'done', title: 'Done', items: [{ id: '4', content: 'Setup Project' }] }
  })

  const onDragEnd = (result) => {
    const { source, destination } = result
    if (!destination) return

    if (source.droppableId === destination.droppableId) {
      const col = columns[source.droppableId]
      const newItems = reorder(col.items, source.index, destination.index)
      setColumns({ ...columns, [col.id]: { ...col, items: newItems } })
    } else {
      const sourceCol = columns[source.droppableId]
      const destCol = columns[destination.droppableId]
      const [newSource, newDest] = moveItem(sourceCol.items, destCol.items, source.index, destination.index)
      setColumns({
        ...columns,
        [sourceCol.id]: { ...sourceCol, items: newSource },
        [destCol.id]: { ...destCol, items: newDest }
      })
    }
  }

  return (
    <div>
      <h3>Kanban Board</h3>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="row">
          {Object.values(columns).map((col) => (
            <div key={col.id} className="col-md-4">
              <h5>{col.title}</h5>
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className={`drop-area ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}>
                    {col.items.map((item, i) => (
                      <Draggable key={item.id} draggableId={item.id} index={i}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="card mb-2">
                            <div className="card-body p-2">{item.content}</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  )
}

// Form Builder Example
function FormBuilderExample() {
  const toolbox = [
    { id: 'tool-text', type: 'text', label: 'Text Input' },
    { id: 'tool-select', type: 'select', label: 'Select Dropdown' },
    { id: 'tool-checkbox', type: 'checkbox', label: 'Checkbox' },
    { id: 'tool-submit', type: 'submit', label: 'Submit Button' }
  ]

  const [formFields, setFormFields] = useState([])

  const onDragEnd = (result) => {
    const { source, destination } = result
    if (!destination) return

    // from toolbox to form
    if (source.droppableId === 'toolbox' && destination.droppableId === 'form') {
      const tool = toolbox[source.index]
      const newField = { id: `f-${Date.now()}`, type: tool.type, label: tool.label }
      const updated = Array.from(formFields)
      updated.splice(destination.index, 0, newField)
      setFormFields(updated)
    }

    // reorder inside form
    if (source.droppableId === 'form' && destination.droppableId === 'form') {
      const reordered = reorder(formFields, source.index, destination.index)
      setFormFields(reordered)
    }
  }

  return (
    <div>
      <h3>Form Builder</h3>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="row">
          <div className="col-md-4">
            <h5>Toolbox</h5>
            <Droppable droppableId="toolbox" isDropDisabled={true}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="drop-area">
                  {toolbox.map((tool, i) => (
                    <Draggable key={tool.id} draggableId={tool.id} index={i}>
                      {(provided) => (
                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="card mb-2">
                          <div className="card-body p-2">{tool.label}</div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>

          <div className="col-md-8">
            <h5>Form Canvas</h5>
            <Droppable droppableId="form">
              {(provided, snapshot) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className={`drop-area ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}>
                  {formFields.map((f, i) => (
                    <Draggable key={f.id} draggableId={f.id} index={i}>
                      {(provided) => (
                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="card mb-2">
                          <div className="card-body p-2 d-flex justify-content-between">
                            <span>{f.label}</span>
                            <button className="btn btn-sm btn-danger" onClick={() => setFormFields(formFields.filter((_, idx) => idx !== i))}>X</button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </div>
      </DragDropContext>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('kanban')
  return (
    <div className="container py-4">
      <ul className="nav nav-tabs mb-3">
        <li className="nav-item"><button className={`nav-link ${tab==='kanban'?'active':''}`} onClick={()=>setTab('kanban')}>Kanban</button></li>
        <li className="nav-item"><button className={`nav-link ${tab==='form'?'active':''}`} onClick={()=>setTab('form')}>Form Builder</button></li>
      </ul>
      {tab==='kanban'?<KanbanExample/>:<FormBuilderExample/>}
    </div>
  )
}
