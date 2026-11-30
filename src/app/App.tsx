import { ProgressPanel } from '../features/career/components/ProgressPanel';
import { Keyboard } from '../features/keyboard/components/Keyboard';
import { NetworkPreview } from '../features/network/components/NetworkPreview';
import { Hud } from '../features/player/components/Hud';
import { ShopPreview } from '../features/shop/components/ShopPreview';
import { Terminal } from '../features/terminal/components/Terminal';

export default function App() {
  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient-grid" />

      <Hud />

      <main className="game-layout">
        <section className="play-column" aria-label="Zona principal de juego">
          <Terminal />
          <Keyboard />
        </section>

        <aside className="side-column" aria-label="Progresión y próximos sistemas">
          <ProgressPanel />
          <NetworkPreview />
          <ShopPreview />
        </aside>
      </main>

      <footer className="prototype-note">
        <span>Prototipo visual v0.1</span>
        <p>Prioridad actual: validar claridad visual, satisfacción del tap y lectura de progresión.</p>
      </footer>
    </div>
  );
}
