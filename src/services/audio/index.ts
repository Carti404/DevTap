import type { SfxPort } from './audio.types';
import { WebAudioSfx } from './webAudioSfx';

/** Implementación activa. Para samples reales (Howler o plugin nativo) basta con otra clase que cumpla SfxPort. */
export const sfx: SfxPort = new WebAudioSfx();
export type { SfxName, SfxPort, SwitchProfileId } from './audio.types';
