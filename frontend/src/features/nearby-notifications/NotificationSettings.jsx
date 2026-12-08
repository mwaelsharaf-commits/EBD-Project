import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api';
import NearbyDeals from './NearbyDeals';
import './notifications.css';

// Keep the existing discovery route for backwards compatibility with email links.
export default function NotificationSettings() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const deal = params.get('deal');
  const settings = '/location-settings' + (deal ? '?deal=' + encodeURIComponent(deal) : '');
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (user.role !== 'customer') return;
    let active = true;
    api('/notifications/preferences').then(data => { if (active) setPreferences(data.preferences); })
      .catch(e => { if(active) setError(e.message); }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, [user.id, user._id, user.role]);
  if (user.role === 'business') return <Navigate to="/location-settings" replace/>;
  return <main className="nearby-page nearby-page-discover">
    {loading ? <p role="status">Loading your saved location…</p> : error ? <p className="nearby-error" role="alert">{error}</p> : preferences ? <>
      <div className="nearby-saved-bar"><MapPin size={17}/><span>Saved location · Within {preferences.radiusKm} km</span><Link to={settings} title="Change location" aria-label="Change location"><MapPin size={19}/></Link></div>
      <NearbyDeals key={user._id || user.id}/>
    </> : <section className="nearby-discovery nearby-empty nearby-location-empty"><MapPin size={32}/><h2>Good things are near.</h2><p>Set your location to {deal ? 'discover the offer from your email and other nearby deals' : 'discover nearby deals'}.</p><Link className="nearby-offer-cta" to={settings}>Set my location</Link></section>}
  </main>;
}
