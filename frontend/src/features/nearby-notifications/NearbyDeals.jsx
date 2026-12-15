import SlotPhoto from "../../components/SlotPhoto";
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api';

const formatDate = value => new Date(value).toLocaleString('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
});
const money = value => new Intl.NumberFormat('en-EG', { maximumFractionDigits: 2 }).format(value) + ' EGP';

export default function NearbyDeals({ refreshVersion }) {
  const [searchParams] = useSearchParams();
  const selectedId = searchParams.get('deal');
  const [deals, setDeals] = useState([]);
  const [radius, setRadius] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const selectedRef = useRef(null);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    api('/notifications/deals').then(data => {
      if (!active) return;
      setDeals(data.deals); setRadius(data.radiusKm ?? null);
    }).catch(e => { if (active) { setDeals([]); setError(e.message); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refresh, refreshVersion]);
  useEffect(() => {
    if (!loading && !error && selectedId && selectedRef.current) {
      selectedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [loading, error, selectedId, deals]);
  const selected = deals.find(deal => deal._id === selectedId);
  const ordered = selected ? [selected, ...deals.filter(deal => deal._id !== selectedId)] : deals;
  return <section className="nearby-discovery" aria-labelledby="nearby-discovery-title">
    <div className="nearby-discovery-heading">
      <div><div className="nearby-eyebrow">✦ THE NEARBY EDIT</div>
        <h2 id="nearby-discovery-title">Discover deals near you.</h2>
        <p>Fresh finds, lovely savings, right around the corner.</p></div>
      <button type="button" className="nearby-refresh" disabled={loading} onClick={() => setRefresh(v => v + 1)}>↻ Refresh</button>
    </div>
    {loading && <p role="status">Finding nearby deals…</p>}
    {error && <p className="nearby-error" role="alert">{error}</p>}
    {!loading && !error && <>
      <p className="nearby-count" role="status">{deals.length} available {deals.length === 1 ? 'offer' : 'offers'}{radius !== null ? ` within your ${radius} km radius` : ''}.</p>
      {selectedId && !selected && <p className="nearby-notice" role="status">The offer from your email is no longer available in your saved area. It may have expired, sold out, been removed, or be outside your current radius. <Link to="/deals">Browse all deals.</Link></p>}
      {!deals.length && <div className="nearby-empty"><h3>No nearby deals yet.</h3><p>Try a larger radius and save your preferences, or check back soon.</p></div>}
      <div className="nearby-discovery-grid">
        {ordered.map(deal => {
          const highlighted = deal._id === selectedId;
          const discount = deal.originalPrice > 0 ? Math.round((1 - deal.dealPrice / deal.originalPrice) * 100) : 0;
          return <article key={deal._id} ref={highlighted ? selectedRef : null} className={`nearby-offer${highlighted ? ' nearby-offer-selected' : ''}`}>
            {highlighted && <div className="nearby-email-label">✉ OFFER FROM YOUR EMAIL</div>}
            <SlotPhoto slot={deal} />
            <div className="nearby-offer-top"><span className="nearby-category">{deal.category || 'NEARBY DEAL'}</span><span className="nearby-discount">{discount}% OFF</span></div>
            <h3>{deal.serviceName}</h3><p className="nearby-business-name">{deal.businessName}</p>
            <p className="nearby-offer-distance">📍 {deal.distanceKm < 0.1 ? 'Very close to you' : `${deal.distanceKm.toFixed(1)} km away`}</p>
            <p className="nearby-offer-meta">{formatDate(deal.startTime)} · {deal.spotsLeft} {deal.spotsLeft === 1 ? 'spot' : 'spots'} left</p>
            <div className="nearby-offer-price"><strong>{money(deal.dealPrice)}</strong><del>{money(deal.originalPrice)}</del></div>
            <Link className="nearby-offer-cta" to={`/deals/${encodeURIComponent(deal._id)}`}>Make it yours ↗</Link>
          </article>;
        })}
      </div>
    </>}
  </section>;
}
