/**
 * @market/ui - 通用 UI 组件库
 * 包含原子组件、导航组件、数据展示组件和反馈组件
 */

// Primitives - 原子组件
export { Button, type ButtonProps } from "./src/primitives/Button";
export { Card, type CardProps } from "./src/primitives/Card";
export { Badge, type BadgeProps } from "./src/primitives/Badge";
export { Tag, TagGroup, type TagProps, type TagGroupProps } from "./src/primitives/Tag";
export { Avatar, type AvatarProps } from "./src/primitives/Avatar";
export { Icon, type IconProps } from "./src/primitives/Icon";

// Navigation - 导航组件
export { Tabs, type TabsProps, type TabItem } from "./src/navigation/Tabs";
export { FilterGroup, type FilterGroupProps, type FilterOption } from "./src/navigation/FilterGroup";
export { StepIndicator, type StepIndicatorProps } from "./src/navigation/StepIndicator";

// Data Display - 数据展示组件
export { StatCard, type StatCardProps } from "./src/data-display/StatCard";
export { EmptyState, type EmptyStateProps } from "./src/data-display/EmptyState";

// Feedback - 反馈组件
export { Spinner, LoadingOverlay, type SpinnerProps, type LoadingOverlayProps } from "./src/feedback/Spinner";
