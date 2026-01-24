/**
 * Tag - 技能/分类标签组件
 * 支持选中状态和交互
 */
import React from "react";

export interface TagProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** 是否选中 */
  selected?: boolean;
  /** 尺寸 */
  size?: "sm" | "md";
  /** 是否可移除 */
  removable?: boolean;
  /** 点击回调 */
  onClick?: () => void;
  /** 移除回调 */
  onRemove?: () => void;
}

const sizeClasses: Record<NonNullable<TagProps["size"]>, string> = {
  sm: "px-2 py-1 text-[10px]",
  md: "px-3 py-1.5 text-xs",
};

export const Tag: React.FC<TagProps> = ({
  selected = false,
  size = "md",
  removable = false,
  onClick,
  onRemove,
  className = "",
  children,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center gap-1 rounded-lg font-bold transition-all";
  const selectedClasses = selected
    ? "bg-primary text-background-dark"
    : "bg-surface-dark text-gray-400 border border-white/10 hover:border-primary/30";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClasses} ${selectedClasses} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
      {removable && (
        <span
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="material-symbols-outlined text-[10px] hover:text-red-400 cursor-pointer"
        >
          close
        </span>
      )}
    </button>
  );
};

export interface TagGroupProps {
  /** 标签列表 */
  tags: string[];
  /** 已选标签 */
  selectedTags?: string[];
  /** 选择变化回调 */
  onChange?: (selected: string[]) => void;
  /** 是否支持多选 */
  multiple?: boolean;
  /** 标签尺寸 */
  size?: TagProps["size"];
  /** 容器类名 */
  className?: string;
}

export const TagGroup: React.FC<TagGroupProps> = ({
  tags,
  selectedTags = [],
  onChange,
  multiple = true,
  size = "md",
  className = "",
}) => {
  const handleToggle = (tag: string) => {
    if (!onChange) return;

    if (multiple) {
      const newSelected = selectedTags.includes(tag)
        ? selectedTags.filter((t) => t !== tag)
        : [...selectedTags, tag];
      onChange(newSelected);
    } else {
      onChange(selectedTags.includes(tag) ? [] : [tag]);
    }
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <Tag
          key={tag}
          selected={selectedTags.includes(tag)}
          size={size}
          onClick={() => handleToggle(tag)}
        >
          {tag}
        </Tag>
      ))}
    </div>
  );
};
