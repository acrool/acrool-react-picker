# Acrool React Picker

<a href="https://acrool-react-picker.pages.dev/" title="Acrool React Picker - This is a react method to quickly combine buttons with Picker">
    <img src="https://raw.githubusercontent.com/acrool/acrool-react-picker/main/example/public/og.webp" alt="Acrool React Picker Logo"/>
</a>

<p align="center">
    This is a react method to quickly combine buttons with Picker
</p>

<div align="center">

[![NPM](https://img.shields.io/npm/v/@acrool/react-picker.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-picker)
[![npm](https://img.shields.io/bundlejs/size/@acrool/react-picker?style=for-the-badge)](https://github.com/acrool/@acrool/react-picker/blob/main/LICENSE)
[![npm](https://img.shields.io/npm/l/@acrool/react-picker?style=for-the-badge)](https://github.com/acrool/react-picker/blob/main/LICENSE)

[![npm downloads](https://img.shields.io/npm/dm/@acrool/react-picker.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-picker)
[![npm](https://img.shields.io/npm/dt/@acrool/react-picker.svg?style=for-the-badge)](https://www.npmjs.com/package/@acrool/react-picker)

</div>


`^2.0.0 support react >=18.0.0 <20.0.0, animation by motion (Web Animations API), no framer-motion`

`^1.1.0 support react >=18.0.0 <20.0.0, framer-motion`



## Features

- Quickly create various Pickers such as Datepicker, timepicker, Select dropdown, etc.
- Plug and unplug using `motion` (`AnimatePresence` + the mini `animate`, Web Animations API)
- Simulate the browser's native drop-down menu behavior (click outside to close, lose focus to close, open the menu when the keyboard is pressed or blank)
- The agent menu OnChange and value changes can be controlled freely and will be saved when the menu is closed.


## Install

```bash
yarn add @acrool/react-picker
```

## Usage

add in your index.tsx
```tst
import "@acrool/react-picker/dist/index.css";
```

add in your App.tsx


```tsx
import {isEmpty} from '@acrool/js-utils/equal';
import clsx from 'clsx';
import React, {ForwardedRef} from 'react';
import styled, {css} from 'styled-components';

import NumberKeyboard from './NumberKeyboard';
import {createPicker, usePicker} from '@acrool/react-picker';




interface IProps extends FCProps {
  value?: number
  options?: number[]
  onChange?: (value: number) => void
  placeholder?: string
}



/**
 * Select Number Keyboard
 */
const SelectNumberKeyboard = ({
    id,
    placeholder = '0',
}: IProps, ref?: ForwardedRef<HTMLButtonElement>) => {
  const Picker = usePicker();

  /**
   * Clean
   */
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    Picker.onChange(0);
  };

  const isPlaceholderValue = isEmpty(Picker.value);

  return <SelectNumberKeyboardRoot
          ref={ref}
          type="button"
          onMouseDown={Picker.toggle}
          isFocus={Picker.isInputFocus}
          onFocus={Picker.inputFocus}
    >
      <Text isPlaceholderValue={isPlaceholderValue}>
        {isPlaceholderValue ? placeholder: Picker.value}
      </Text>
  </SelectNumberKeyboardRoot>;
};


const Picker = (props: IProps) => {
  const Picker = usePicker();

  const handleClickPicker = (addNumber: number) => {
    let result = 0;
    const currValue = Picker.value ?? 0;
    if(addNumber >= 0){
      result = currValue + addNumber;
    }
    Picker.onChange(result);
  };

  return <NumberKeyboard
          data={props.options}
          onChange={handleClickPicker}
  />;
};

export default createPicker(
        SelectNumberKeyboard,
        Picker
);


const SelectNumberKeyboardRoot = styled.button<{
  isFocus?: boolean,
}>`
    transition: box-shadow .15s ease-in-out;

    ${props => props.isFocus && css`
        box-shadow: 0 0 0 0.2rem rgb(0 123 255 / 25%);
    `}

`;
```


## If you need to automatically infer types

```tsx

export default createPicker(
        SelectNumberKeyboard,
        Picker
) as <V extends any>(props: IProps<V>) => JSX.Element;
```


## If you need to not hide trigger onChange

```tsx

export default createPicker(
        SelectNumberKeyboard,
        Picker,
    {
        isEnableHideSave: false,
        isEnableClickOutSiteHidden: false
    }
) as <V extends any>(props: IProps<V>) => JSX.Element;
```


There is also a example that you can play with it:

[![Play react-editext-example](https://raw.githubusercontent.com/acrool/acrool-react-picker/main/play-in-example-button.svg)](https://acrool-react-picker.pages.dev)


## Focus an element when the picker opens

When the dropdown content mounts, the picker is not displayed yet, so calling `focus()` in a mount effect (or using `autoFocus`) has no effect.
Wait for `isReady` from `usePicker()`: it becomes `true` once the picker is displayed and positioned, and goes back to `false` after it is hidden.

```tsx
const Dropdown = () => {
  const Picker = usePicker();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if(Picker.isReady){
      inputRef.current?.focus();
    }
  }, [Picker.isReady]);

  return <input ref={inputRef} type="search"/>;
};
```


## Precautions

- The main control controls the opening and closing of the menu. You need to use `onMousedown` instead of `onClick`.
- The main control needs to use button to have the Tab focus function, where `react-hook-form` is very useful
- The main control needs to use button. If you want to add a clear button in the inner layer, remember that it cannot be button, because `button > button` is an html structure error, and you need to use `onMousedown` instead of `onClick`.


## Ref warning

`Warning: forwardRef render functions accept exactly two parameters: props and ref. Did you forget to use the ref parameter?`

```tsx
interface IProps {
  value: string, 
  onChange:(value: string) => void
}
const DateTimeField = (props: IProps) => {}

// fix to 
const DateTimeFieldAfter = (props: IProps, ref?: ForwardedRef<HTMLElement>) => {}
```


## There is an onClick event in the outer layer, causing the picker to click and trigger

It should be set in the outer layer to prevent bubbling.

```tsx
const handleOnClick = (e: React.MouseEvent) => {
    e.stopPropagation();
}

return <DropdownRoot onClick={handleOnClick}>
        <DropTitle>{i18n('page.workspaceTask.action.subTask', {def: 'SubTask'})}</DropTitle>
    </DropdownRoot>;
```

## Custom animation

Animations are played by the mini `animate` from `motion` (Web Animations API), and the menu is removed only after the exit animation has finished.
Use `motionProps` together with `isDisabledAutoPosition` to position and animate the menu yourself:

```tsx
import {createPicker, IMotionOptions} from '@acrool/react-picker';

const slideInBottom: IMotionOptions = {
    // static styles that are not animated
    style: {position: 'fixed', bottom: 0, left: 0, right: 0},
    // keyframes: a single value animates from the current state, an array is the full keyframe list
    enter: {
        keyframes: {transform: ['translateY(100%)', 'translateY(0%)'], opacity: [.9, 1]},
        options: {duration: .3, ease: 'easeOut'},
    },
    exit: {
        keyframes: {transform: 'translateY(100%)', opacity: .9},
        options: {duration: .18, ease: 'easeOut'},
    },
};

export default createPicker(Main, Dropdown, {
    motionProps: slideInBottom,
    isVisibleMask: true,
    isDisabledAutoPosition: true,
});
```

### Migrating from 1.x

- `framer-motion` is replaced by `motion` (installed as a dependency, nothing to add on your side).
- `motionProps` no longer takes framer-motion `variants` / `transition`. Move the values of `variants.initial` that are not animated into `style`, and describe the animation with `enter` / `exit` as above. Write movement and scaling as `transform` strings.
- The package no longer bundles `react/jsx-runtime`, so it also renders under Preact (`preact/compat`).


## License

MIT © [Acrool](https://github.com/acrool) & [Imagine](https://github.com/imagine10255)

