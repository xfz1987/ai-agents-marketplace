export interface FilterOption<T = string> {
    id: T;
    label: string;
    icon?: string;
    count?: number;
}
export interface FilterGroupProps<T = string> {
    /** 选项列表 */
    options: FilterOption<T>[];
    /** 当前选中值（单选） */
    value?: T;
    /** 当前选中值（多选） */
    values?: T[];
    /** 选择变化回调（单选） */
    onChange?: (value: T) => void;
    /** 选择变化回调（多选） */
    onMultiChange?: (values: T[]) => void;
    /** 是否支持多选 */
    multiple?: boolean;
    /** 尺寸 */
    size?: "sm" | "md";
    /** 容器类名 */
    className?: string;
}
export declare function FilterGroup<T extends string = string>({ options, value, values, onChange, onMultiChange, multiple, size, className, }: FilterGroupProps<T>): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=FilterGroup.d.ts.map