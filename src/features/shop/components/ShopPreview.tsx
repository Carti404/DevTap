const switches = [
  { name: 'Membrana suave', rarity: 'inicial', sound: 'silencioso', owned: true },
  { name: 'Blue Clicky', rarity: 'común', sound: 'click metálico', owned: false },
  { name: 'Brown Tactile', rarity: 'raro', sound: 'tactile suave', owned: false },
];

const boosters = [
  { name: 'Compilador Turbo', effect: 'tap x5 temporal' },
  { name: 'Auto-Script Bot', effect: '15 taps/s por 45 s' },
  { name: 'Overclock de Red', effect: 'uptime máximo' },
];

export function ShopPreview() {
  return (
    <section className="side-card shop-card">
      <div className="card-heading compact">
        <div>
          <p className="eyebrow">Tienda conceptual</p>
          <h2>Switches y boosters</h2>
        </div>
      </div>

      <div className="switch-list">
        {switches.map((item) => (
          <article key={item.name} className={`switch-item ${item.owned ? 'owned' : ''}`}>
            <div className="switch-sample">
              <span />
              <span />
            </div>
            <div>
              <h3>{item.name}</h3>
              <p>{item.sound}</p>
            </div>
            <span className="rarity-chip">{item.owned ? 'equipado' : item.rarity}</span>
          </article>
        ))}
      </div>

      <div className="booster-grid">
        {boosters.map((booster) => (
          <article key={booster.name} className="booster-item">
            <span>✦</span>
            <h3>{booster.name}</h3>
            <p>{booster.effect}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
