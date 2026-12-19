import {act, fireEvent, render, screen} from '@testing-library/react';
import React, {ForwardedRef, useEffect, useState} from 'react';

import {usePicker} from '../PickerProvider';
import createPicker from './createPicker';


// js-logger 只有 ESM (.mjs) 的版本，jest 不轉譯它；測試裡用不到實際的輸出
jest.mock('@acrool/js-logger', () => ({
    __esModule: true,
    default: {warning: jest.fn(), info: jest.fn(), danger: jest.fn()},
}));


interface IProps {
    value?: string
    onChange?: (value: string) => void
}

const Main = (props: IProps, ref?: ForwardedRef<HTMLButtonElement>) => {
    const Picker = usePicker();
    return <button ref={ref} type="button" data-testid="main" onClick={Picker.toggle}>
        {Picker.value ?? 'empty'}
    </button>;
};

const Dropdown = () => {
    const Picker = usePicker();
    return <ul data-testid="dropdown">
        <li data-testid="option-b" onClick={() => {
            Picker.onChange('b');
            Picker.hide();
        }}>b</li>
    </ul>;
};

/**
 * 等 requestAnimationFrame 與後續的畫面更新
 */
const flushFrame = async () => {
    await act(async () => {
        await new Promise(resolve => window.requestAnimationFrame(() => resolve(undefined)));
    });
};


describe('createPicker', () => {
    it('預設不顯示選單，點主元件後顯示在 portal', async () => {
        const Picker = createPicker(Main, Dropdown);
        render(<Picker value="a" onChange={jest.fn()}/>);

        expect(screen.queryByTestId('dropdown')).toBeNull();

        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();

        expect(screen.queryByTestId('dropdown')).not.toBeNull();
        expect(screen.getByTestId('main').contains(screen.getByTestId('dropdown'))).toBe(false);
    });

    it('展開後在下一次繪製前就顯示：不等 requestAnimationFrame，進場動畫才會從第一格開始被看到', async () => {
        const Picker = createPicker(Main, Dropdown);
        render(<Picker value="a" onChange={jest.fn()}/>);

        fireEvent.click(screen.getByTestId('main'));
        // 只清空 microtask，不經過任何一個 animation frame
        await act(async () => {
            await Promise.resolve();
        });

        const wrapper = screen.getByTestId('dropdown').parentElement as HTMLElement;
        expect(wrapper.isConnected).toBe(true);
        expect(wrapper.style.display).toBe('flex');
    });

    it('再點一次關閉：沒有 Web Animations API 的環境不等動畫，直接移除', async () => {
        const Picker = createPicker(Main, Dropdown);
        render(<Picker value="a" onChange={jest.fn()}/>);

        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();
        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();

        expect(screen.queryByTestId('dropdown')).toBeNull();
    });

    it('選了項目後關閉，並以新的值呼叫 onChange', async () => {
        const onChange = jest.fn();
        const Picker = createPicker(Main, Dropdown);
        render(<Picker value="a" onChange={onChange}/>);

        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();
        fireEvent.click(screen.getByTestId('option-b'));
        await flushFrame();
        await flushFrame();

        expect(screen.queryByTestId('dropdown')).toBeNull();
        expect(onChange).toHaveBeenCalledWith('b');
    });

    it('點外面關閉時，在下一次繪製前就把新的值交給外層：主元件不會先畫出舊的值再跳成新的', async () => {
        // 主元件：選單開著顯示正在選的值，關閉後顯示外層的值（多選的按鈕就是這樣）
        const ControlledMain = (props: IProps, ref?: ForwardedRef<HTMLButtonElement>) => {
            const Picker = usePicker();
            return <button ref={ref} type="button" data-testid="main" onClick={Picker.toggle}>
                {Picker.isVisible ? Picker.value: props.value}
            </button>;
        };
        // 選了不關閉
        const KeepOpenDropdown = () => {
            const Picker = usePicker();
            return <ul data-testid="dropdown">
                <li data-testid="option-b" onClick={() => Picker.onChange('b')}>b</li>
            </ul>;
        };
        const Picker = createPicker(ControlledMain, KeepOpenDropdown);
        const Controlled = () => {
            const [value, setValue] = useState('a');
            return <Picker value={value} onChange={setValue}/>;
        };
        render(<Controlled/>);

        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();
        fireEvent.click(screen.getByTestId('option-b'));
        await flushFrame();
        expect(screen.getByTestId('main').textContent).toBe('b');

        // 不經過 act：只清空 microtask，等同瀏覽器下一次繪製前的畫面
        const environment = globalThis as {IS_REACT_ACT_ENVIRONMENT?: boolean};
        const previous = environment.IS_REACT_ACT_ENVIRONMENT;
        environment.IS_REACT_ACT_ENVIRONMENT = false;
        try {
            document.body.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
            await Promise.resolve();
            await Promise.resolve();

            expect(screen.getByTestId('main').textContent).toBe('b');
        } finally {
            environment.IS_REACT_ACT_ENVIRONMENT = previous;
        }
        await flushFrame();
        expect(screen.getByTestId('main').textContent).toBe('b');
    });

    it('不自動定位時套用 motionProps 的固定樣式與 className', async () => {
        const Picker = createPicker(Main, Dropdown, {
            isDisabledAutoPosition: true,
            motionProps: {
                className: 'custom-picker',
                style: {position: 'fixed', bottom: 0},
                enter: {keyframes: {transform: ['translateY(100%)', 'translateY(0%)']}},
            },
        });
        render(<Picker value="a" onChange={jest.fn()}/>);

        fireEvent.click(screen.getByTestId('main'));
        await flushFrame();

        const wrapper = screen.getByTestId('dropdown').parentElement as HTMLElement;
        expect(wrapper.className).toContain('custom-picker');
        expect(wrapper.style.position).toBe('fixed');
        // 不播放動畫時直接套用進場的最後一格
        expect(wrapper.style.transform).toBe('translateY(0%)');
    });

    describe('isReady：選單顯示並定位好了，內容才能聚焦、量尺寸', () => {
        /**
         * 記下每一次 effect 執行時的 isReady，以及當下外框的 display、是否已經在 document 上
         * @param log 紀錄
         */
        const createProbe = (log: Array<{isReady: boolean, display: string, isConnected: boolean}>) => {
            const Probe = () => {
                const Picker = usePicker();
                useEffect(() => {
                    const wrapper = document.querySelector('[data-testid="probe"]')?.parentElement as HTMLElement;
                    log.push({isReady: Picker.isReady, display: wrapper.style.display, isConnected: wrapper.isConnected});
                }, [Picker.isReady]);
                return <input data-testid="probe"/>;
            };
            return Probe;
        };

        it('內容剛掛上時還是 false（外框還沒顯示），顯示之後變成 true', async () => {
            const log: Array<{isReady: boolean, display: string, isConnected: boolean}> = [];
            const Picker = createPicker(Main, createProbe(log));
            render(<Picker value="a" onChange={jest.fn()}/>);

            fireEvent.click(screen.getByTestId('main'));
            await flushFrame();

            expect(log[0]).toEqual({isReady: false, display: 'none', isConnected: expect.any(Boolean)});
            expect(log[log.length - 1]).toEqual({isReady: true, display: 'flex', isConnected: true});
        });

        it('不自動定位時也一樣：掛上 document 之後才是 true', async () => {
            const log: Array<{isReady: boolean, display: string, isConnected: boolean}> = [];
            const Picker = createPicker(Main, createProbe(log), {isDisabledAutoPosition: true});
            render(<Picker value="a" onChange={jest.fn()}/>);

            fireEvent.click(screen.getByTestId('main'));
            await flushFrame();

            expect(log[0].isReady).toBe(false);
            expect(log[log.length - 1]).toEqual({isReady: true, display: '', isConnected: true});
        });

        it('關閉後再打開，會重新從 false 開始', async () => {
            const log: Array<{isReady: boolean, display: string, isConnected: boolean}> = [];
            const Picker = createPicker(Main, createProbe(log));
            render(<Picker value="a" onChange={jest.fn()}/>);

            fireEvent.click(screen.getByTestId('main'));
            await flushFrame();
            fireEvent.click(screen.getByTestId('main'));
            await flushFrame();
            log.length = 0;

            fireEvent.click(screen.getByTestId('main'));
            await flushFrame();

            expect(log[0].isReady).toBe(false);
            expect(log[log.length - 1].isReady).toBe(true);
        });
    });
});
