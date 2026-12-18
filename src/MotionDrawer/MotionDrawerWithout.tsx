import {clsx} from 'clsx';
import React, {ForwardedRef, forwardRef, ReactNode, RefObject, useRef,} from 'react';

import {usePicker} from '../PickerProvider';
import {IMotionOptions, IPickerOption} from '../types';
import {setForwardedRef, useIsomorphicLayoutEffect} from '../utils';
import styles from './motion-drawer.module.scss';
import usePresenceMotion from './usePresenceMotion';



interface IProps {
    pickerOptions?: IPickerOption
    children: ReactNode
    isDebug?: boolean
    onKeyDown?: (e: React.KeyboardEvent) => void
    isVisibleMask?: boolean
    motionProps?: IMotionOptions
    onReady?: () => void
}


/**
 * Motion 動畫 (不自動定位，位置與動畫由 motionProps 決定)
 *
 * 需放在 AnimatePresence 內：離場動畫播完才會移除節點
 * @param isDebug
 * @param onKeyDown
 * @param isVisibleMask
 * @param motionProps
 * @param onReady 已經掛上 document
 * @param children
 * @param ref
 */
const MotionDrawerWithout = ({
    children,
    isDebug = false,
    onKeyDown,
    isVisibleMask,
    motionProps,
    onReady,
}: IProps, ref?: ForwardedRef<HTMLDivElement>) => {
    const pickerRef = useRef<HTMLDivElement>(null);
    const maskRef = useRef<HTMLDivElement>(null);

    const Picker = usePicker();

    usePresenceMotion({maskRef, mainRef: pickerRef, motionProps});

    // portal 的容器在子層的 layout effect 之後才掛上 document，所以延到 microtask 才通知 (和 MotionDrawer 同一個時機)
    useIsomorphicLayoutEffect(() => {
        if(!Picker.isVisible){
            return;
        }

        let isCancelled = false;
        Promise.resolve().then(() => {
            if(isCancelled || !pickerRef.current) return;
            onReady?.();
        });

        return () => {
            isCancelled = true;
        };
    }, [Picker.isVisible]);

    return <>
        {isVisibleMask &&
            <div
                key="mask"
                ref={maskRef}
                className={styles.motionMaskWrapper}
            />
        }

        <div
            key="main"
            ref={setForwardedRef(ref, pickerRef)}
            className={clsx(styles.motionAnimationWrapper, motionProps?.className)}
            style={motionProps?.style}
            onKeyDown={onKeyDown}
            data-debug={isDebug ? '': undefined}
        >
            {children}
        </div>
    </>;

};

export default forwardRef(MotionDrawerWithout);


