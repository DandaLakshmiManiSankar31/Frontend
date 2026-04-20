import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { Checkbox } from "antd";
import React, { useEffect, useState, useRef } from "react";

// Updated component for rendering test parameters with drag & drop
export const RenderTestParameters = ({
  record,
  checkboxState,
  handleCheckboxChange,
}) => {
  // Local state for ordering – initialized from record.param
  const [localParameters, setLocalParameters] = useState(record?.param || []);

  // Update local state when record.param changes
  useEffect(() => {
    if (record?.param) {
      setLocalParameters(record.param);
    }
  }, [record?.param]);

  // Handle drag end to update the local order
  const onDragEnd = (result) => {
    if (!result.destination) return; // Dropped outside the list

    const items = Array.from(localParameters);
    // Remove the dragged item from its original position
    const [reorderedItem] = items.splice(result.source.index, 1);
    // Insert it into the new position
    items.splice(result.destination.index, 0, reorderedItem);
    setLocalParameters(items);

    // OPTIONAL: Send updated order to your backend here
    // const payload = items.map((item, index) => ({
    //   parameter_uid: item.parameter_uid,
    //   order: index,
    // }));
    // updateBackendOrder(payload);
  };

  // Inner component to ensure consistent width during dragging
  const DraggableItem = ({ item, index }) => {
    const itemRef = useRef(null);
    const [width, setWidth] = useState(null);

    // Measure the original width of the item when mounted
    useEffect(() => {
      if (itemRef.current) {
        setWidth(itemRef.current.offsetWidth);
      }
    }, []);

    const checked = checkboxState[item.parameter_uid] || false;

    return (
      <Draggable
        key={item.parameter_uid}
        draggableId={item.parameter_uid}
        index={index}
      >
        {(provided, snapshot) => (
          <div
            ref={(el) => {
              provided.innerRef(el);
              itemRef.current = el;
            }}
            // We attach only draggableProps to the container;
            // the dragHandleProps will go on the icon so the user
            // can grab the "hamburger" to reorder.
            {...provided.draggableProps}
            style={{
              ...provided.draggableProps.style,
              zIndex: snapshot.isDragging ? 1000 : "auto",
              width: snapshot.isDragging && width ? width : "100%",
              background: snapshot.isDragging ? "#fafafa" : "inherit",
            }}
            className="flex items-center justify-between 
                       px-4 py-2 border border-gray-200 rounded-md bg-white"
          >
            {/* Left side: Checkbox + parameter name */}
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={checked}
                onChange={(e) =>
                  handleCheckboxChange(item.parameter_uid, e.target.checked)
                }
                // If you want a teal check using native input:
                // className="form-checkbox h-5 w-5 accent-[#07d2ff]"
              />
              <span>{item.parameter}</span>
            </div>

            {/* Right side: "hamburger" drag handle */}
            <div {...provided.dragHandleProps} className="cursor-move">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 text-gray-500"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 5.25h16.5m-16.5 13.5h16.5M3.75 12h16.5"
                />
              </svg>
            </div>
          </div>
        )}
      </Draggable>
    );
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="droppable-parameters">
        {(provided) => (
          <div
            className="flex flex-col gap-2"
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{ minHeight: "50px" }} // Prevents container collapse during dragging
          >
            {localParameters.map((item, index) => (
              <DraggableItem
                key={item.parameter_uid}
                item={item}
                index={index}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};
