import { useLayoutEffect, useRef } from 'react';
import { enterStagger } from '../components/motion/motion';
import { AboutScreen } from '../features/about/components/AboutScreen';
import { AchievementsScreen } from '../features/achievements/components/AchievementsScreen';
import { CustomizeScreen } from '../features/customize/components/CustomizeScreen';
import { HomeScreen } from '../features/home/components/HomeScreen';
import { NetworkScreen } from '../features/network/components/NetworkScreen';
import { ShopScreen } from '../features/shop/components/ShopScreen';
import { UpgradesScreen } from '../features/upgrades/components/UpgradesScreen';
import { useUiStore } from '../store/uiStore';

const SCREENS = {
  home: HomeScreen,
  red: NetworkScreen,
  mejoras: UpgradesScreen,
  tienda: ShopScreen,
  personalizar: CustomizeScreen,
  logros: AchievementsScreen,
  acerca: AboutScreen,
} as const;

/** Vista activa del juego con entrada escalonada (GSAP) al cambiar. */
export function ScreenOutlet() {
  const tab = useUiStore((s) => s.tab);
  const overlay = useUiStore((s) => s.overlay);
  const id = overlay ?? tab;
  const Screen = SCREENS[id];
  const host = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => enterStagger(host.current), [id]);

  return (
    <div className="screen-host" ref={host} key={id}>
      <Screen />
    </div>
  );
}
