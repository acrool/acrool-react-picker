import CSS from 'csstype';
import {Ref, useEffect, useLayoutEffect} from 'react';


/**
 * 在 client 用 useLayoutEffect（繪製前執行），SSR 退回 useEffect 以免警告
 */
export const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;



/**
* React.forwardRef(props, ref) => {
* const mainRef = useRef(null);
*
* return <textarea ref={setForwardedRef(ref, mainRef) />
*
* @param forwardedRef
* @param localRef
*/
export const setForwardedRef = <T>(
    forwardedRef: Ref<T>|undefined,
    localRef: React.MutableRefObject<T|null>
) => {
    return (node: T | null) => {
        localRef.current = node;
        if (forwardedRef) {
            if (typeof forwardedRef === 'function') {
                forwardedRef(node);
            } else if (forwardedRef) {
                (forwardedRef as {current: T|null}).current = node as T|null;
            }
        }
    };
};
