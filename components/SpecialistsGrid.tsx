'use client';

import { PRICES } from '../lib/core';
import type { SchemeInput, SchemeRole, YesNo } from '../lib/types';

interface SpecialistsGridProps {
  busy: boolean;
  fish: string;
  onFishChange: (id: string) => void;
  offer: string;
  onOfferChange: (val: string) => void;
  scheme: SchemeInput;
  onSchemeChange: (next: SchemeInput) => void;
  onCheckMarine: () => void;
  onCheckMarket: () => void;
  onCheckGovernance: (createTicket: boolean) => void;
}

export function SpecialistsGrid({
  busy,
  fish,
  onFishChange,
  offer,
  onOfferChange,
  scheme,
  onSchemeChange,
  onCheckMarine,
  onCheckMarket,
  onCheckGovernance,
}: SpecialistsGridProps) {
  return (
    <section className="grid">
      <article className="card specialist">
        <span className="tag">Marine Intelligence</span>
        <h2>Harbour advisory</h2>
        <p>
          Location, departure and return windows. Cyclone and severe-weather banner logic with
          IMD/INCOIS links.
        </p>
        <button type="button" disabled={busy} onClick={onCheckMarine}>
          Check advisory
        </button>
      </article>

      <article className="card specialist">
        <span className="tag">Market Intelligence</span>
        <h2>Fish reference price</h2>
        <label>
          Fish
          <select value={fish} onChange={(e) => onFishChange(e.target.value)}>
            {PRICES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Buyer offer Rs/kg
          <input
            inputMode="numeric"
            value={offer}
            onChange={(e) => onOfferChange(e.target.value)}
            placeholder="450"
          />
        </label>
        <button type="button" disabled={busy} onClick={onCheckMarket}>
          Check price
        </button>
      </article>

      <article className="card specialist">
        <span className="tag">Fisheries Governance</span>
        <h2>Scheme sahayam</h2>
        <label>
          I am
          <select
            value={scheme.role}
            onChange={(e) => onSchemeChange({ ...scheme, role: e.target.value as SchemeRole })}
          >
            <option value="crew">Boat crew</option>
            <option value="owner">Boat owner</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Verified list?
          <select
            value={scheme.verifiedList}
            onChange={(e) =>
              onSchemeChange({ ...scheme, verifiedList: e.target.value as YesNo })
            }
          >
            <option value="yes">Yes</option>
            <option value="no">Not sure</option>
          </select>
        </label>
        <label>
          Ration card?
          <select
            value={scheme.rationCard}
            onChange={(e) =>
              onSchemeChange({ ...scheme, rationCard: e.target.value as YesNo })
            }
          >
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <label>
          Bank active?
          <select
            value={scheme.bankActive}
            onChange={(e) =>
              onSchemeChange({ ...scheme, bankActive: e.target.value as YesNo })
            }
          >
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <div className="row">
          <button type="button" disabled={busy} onClick={() => onCheckGovernance(false)}>
            Check
          </button>
          <button
            type="button"
            className="coral"
            disabled={busy}
            onClick={() => onCheckGovernance(true)}
          >
            Create draft ticket
          </button>
        </div>
      </article>
    </section>
  );
}
