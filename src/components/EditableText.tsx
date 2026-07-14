import React, { useState, useEffect } from "react";
import { Check, Edit3 } from "lucide-react";

interface EditableTextProps {
  value: string;
  onSave: (val: string) => void;
  type?: "input" | "textarea";
  className?: string;
  isEditable: boolean;
  label?: string;
}

export default function EditableText({
  value,
  onSave,
  type = "input",
  className = "",
  isEditable,
  label
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  // Sync state with outside value changes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleSave = () => {
    onSave(tempValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && type === "input") {
      handleSave();
    }
    if (e.key === "Escape") {
      setTempValue(value);
      setIsEditing(false);
    }
  };

  if (!isEditable) {
    return <span className={className}>{value}</span>;
  }

  if (isEditing) {
    return (
      <span className="inline-flex flex-col w-full relative z-10" onClick={(e) => e.stopPropagation()}>
        {label && <span className="text-[10px] uppercase font-bold text-emerald-600 mb-1">{label}</span>}
        <span className="flex items-center gap-1 w-full bg-white rounded shadow-md border border-emerald-500 p-1">
          {type === "input" ? (
            <input
              type="text"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 px-2 py-1 text-sm bg-transparent outline-none text-gray-800"
              autoFocus
            />
          ) : (
            <textarea
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={4}
              className="flex-1 px-2 py-1 text-sm bg-transparent outline-none text-gray-800 resize-y"
              autoFocus
            />
          )}
          <button
            onClick={handleSave}
            className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors"
            title="Simpan"
          >
            <Check size={14} />
          </button>
        </span>
      </span>
    );
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative inline-flex items-center gap-1.5 cursor-pointer border border-dashed border-emerald-400 hover:border-emerald-600 hover:bg-emerald-50/50 rounded px-1 -mx-1 transition-all ${className}`}
      title={`Klik untuk mengedit ${label || ""}`}
    >
      <span>{value}</span>
      <Edit3 size={12} className="opacity-40 group-hover:opacity-100 text-emerald-600 transition-opacity flex-shrink-0" />
    </span>
  );
}
