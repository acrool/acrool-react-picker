import Logger from '@acrool/js-logger';
import React, {createContext, useContext} from 'react';

import {EVertical, IPosition} from './types';


interface IContextProps<T = any> {
    hide: () => void
    show: () => void
    toggle: () => void
    isVisible: boolean
    /**
     * 選單已經顯示並定位好了：這之後內容才能聚焦、量尺寸。
     * 內容剛掛上時選單還沒顯示 (還沒掛上 document、或仍是 display: none)，那時呼叫 focus() 不會有作用
     */
    isReady: boolean

    inputFocus: () => void
    inputBlur: () => void
    isInputFocus: boolean

    value?: T

    importantPosition?: IPosition

    vertical: EVertical
    setVertical: (vertical: EVertical) => void

    onChange: (value: T) => void
}

export const PickerProviderContext = createContext<IContextProps>({
    hide: () => Logger.warning('No hide method detected, did you embed your app with Acrool/PickerPortal?'),
    show: () => Logger.warning('No show method detected, did you embed your app with Acrool/PickerPortal?'),
    toggle: () => Logger.warning('No toggle method detected, did you embed your app with Acrool/PickerPortal?'),
    isVisible: false,
    isReady: false,

    inputFocus: () => Logger.warning('No focus method detected, did you embed your app with Acrool/PickerPortal?'),
    inputBlur: () => Logger.warning('No blur method detected, did you embed your app with Acrool/PickerPortal?'),
    isInputFocus: false,

    onChange: () => Logger.warning('No onChange method detected, did you embed your app with Acrool/PickerPortal?'),

    vertical: EVertical.bottom,
    setVertical: () => Logger.warning('No onChange method detected, did you embed your app with Acrool/PickerPortal?'),
});

export const PickerProviderConsumer = PickerProviderContext.Consumer;

export const usePicker = () => useContext(PickerProviderContext);
