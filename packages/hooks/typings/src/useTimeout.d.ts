/**
 * 设置延迟执行的定时器Hook
 *
 * 当delay变化时会重置定时器，但callback变化时不会重置
 *
 * @param callback - 延迟执行的回调函数
 * @param delay - 延迟时间（毫秒）
 *
 * @example
 * ```tsx
 * function TimeoutComponent() {
 *   const [count, setCount] = useState(0);
 *
 *   useTimeout(() => {
 *     console.log('Executed after delay');
 *     setCount(c => c + 1);
 *   }, 2000);
 *
 *   return <div>Count: {count}</div>;
 * }
 * ```
 */
export declare function useTimeout(callback: () => void, delay: number): void;
//# sourceMappingURL=useTimeout.d.ts.map