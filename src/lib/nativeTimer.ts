import { registerPlugin } from '@capacitor/core';
import type { timerFor } from './timer';

type Shown = NonNullable<ReturnType<typeof timerFor>>;

const Timer = registerPlugin<{ show(options: Shown): Promise<void>; hide(): Promise<void> }>('Timer');

export const syncTimer = (shown: Shown | null) => (shown ? Timer.show(shown) : Timer.hide());
