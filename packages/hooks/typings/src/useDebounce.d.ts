/**
 * 防抖Hook，延迟执行回调函数直到指定时间后没有新的调用
 *
 * @param callback - 需要防抖的回调函数
 * @param delay - 延迟时间（毫秒）
 *
 * @example
 * ```tsx
 * function SearchComponent() {
 *   const [inputValue, setInputValue] = useState("");
 *
 *   useDebounce(() => {
 *     // 执行搜索API调用
 *     console.log('Searching for:', inputValue);
 *   }, 500);
 *
 *   return <input onChange={(e) => setInputValue(e.target.value)} />;
 * }
 * ```
 */
export declare const useDebounce: (callback: () => void, delay: number) => void;
//# sourceMappingURL=useDebounce.d.ts.map