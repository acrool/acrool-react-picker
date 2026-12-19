import {useLayoutEffect} from 'react';

interface DropdownCloseListenerProps{
    onPickerHide: () => void
}
/**
 * 透過 unmount 通知選單關閉了
 *
 * 用 useLayoutEffect：關閉的那一次畫面更新還沒繪製前就通知，
 * 外層在 onChange 裡更新的值會跟關閉一起畫出來。
 * 用 useEffect 會晚一格，主元件先畫出舊的值再跳成新的
 * @param onPickerHide
 * @constructor
 */
const PickerHideListener = ({
    onPickerHide
}: DropdownCloseListenerProps) => {
    useLayoutEffect(() => {
        return () => {
            onPickerHide();
        };
    }, []);
    return null;
};

export default PickerHideListener;
