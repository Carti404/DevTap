import { ChunkyButton } from '../../../components/ui/ChunkyButton';
import { GameIcon } from '../../../components/ui/GameIcon';
import { OFFERS, PACKS } from '../../../core/catalog/shop.catalog';
import { redeemOffer } from '../../../store/monetizationActions';
import { useUiStore } from '../../../store/uiStore';

const featured = PACKS[0];

/** Tienda: sobre destacado (abre el modal) y dos ofertas. */
export function ShopScreen() {
  const openModal = useUiStore((s) => s.openModal);

  return (
    <section className="panel-stage" aria-label="Tienda">
      <div className="hero-card" data-in>
        {featured.art && <GameIcon className="pack" name={featured.art} />}
        <div>
          <strong>{`Sobre ${featured.name.toLowerCase()}`}</strong>
          <p>{featured.blurb}</p>
        </div>
        <ChunkyButton variant="play" size="compact" onClick={() => openModal('abrir-sobre')}>
          {`Abrir · ${featured.cost}`}
        </ChunkyButton>
      </div>
      <div className="offer-row" data-in>
        {OFFERS.map((offer) => (
          <div className="mini-card" key={offer.id}>
            <GameIcon name={offer.icon} />
            <strong>{offer.name}</strong>
            <span>{offer.detail}</span>
            <ChunkyButton
              variant={offer.kind === 'rewarded-ad' ? 'peri' : 'primary'}
              size="compact"
              onClick={() => void redeemOffer(offer)}
            >
              {offer.cta}
            </ChunkyButton>
          </div>
        ))}
      </div>
    </section>
  );
}
