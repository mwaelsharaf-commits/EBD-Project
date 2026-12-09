import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, LocateFixed, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api';
import './notifications.css';

export default function LocationSettings() {
  const { user } = useAuth();
  const business = user.role === 'business';
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const deal = params.get('deal');
  const back = business ? '/business-slots' : '/notification-settings' + (deal ? '?deal=' + encodeURIComponent(deal) : '');
  const [location, setLocation] = useState(null);
  const [radius, setRadius] = useState(5);
  const [enabled, setEnabled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    api('/notifications/preferences').then(({preferences}) => {
      if (!active) return;
      if (preferences) setLocation({latitude: preferences.latitude, longitude: preferences.longitude});
      setRadius(preferences?.radiusKm ?? 5);
      setEnabled(preferences?.notificationsEnabled ?? false);
      setSaved(Boolean(preferences));
    }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.id, user._id]);
  function detect() {
    setError('');
    if (!navigator.geolocation) { setError('Location is unavailable in this browser.'); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(p => {
      setLocation({latitude:p.coords.latitude, longitude:p.coords.longitude});
      setSaved(false); setBusy(false);
    }, () => { setBusy(false); setError('Could not access your location. Check browser permissions and try again.'); }, {timeout:15000, maximumAge:0});
  }
  async function save() {
    if (!location) return;
    setError(''); setBusy(true);
    try {
      await api('/notifications/preferences', {method:'PUT', body:{...location, radiusKm:radius, notificationsEnabled:!business && enabled}});
      navigate(back, {replace:true});
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function remove() {
    setError(''); setBusy(true);
    try {
      await api('/notifications/preferences', {method:'DELETE'});
      setLocation(null); setSaved(false); setEnabled(false);
      navigate(back, {replace:true});
    } catch(e) { setError(e.message); } finally {setBusy(false);}
  }
  return <main className="nearby-page nearby-location-page"><section className="nearby-card nearby-location-card">
    <Link className="nearby-back" to={back}><ArrowLeft size={16}/> {business ? 'Back to my slots' : 'Back to nearby deals'}</Link>
    <div className="nearby-location-art" aria-hidden="true"><MapPin size={38}/></div>
    <h1>{business ? 'Set your branch location' : 'Set your location'}</h1>
    <p className="nearby-location-intro">{business ? 'Help nearby customers discover your offers. Save your location while at your branch.' : 'Discover the offers closest to your saved location.'}</p>
    {loading ? <p role="status">Loading saved settings…</p> : <>
      <button type="button" className="nearby-detect" onClick={detect} disabled={busy}><LocateFixed size={18}/> {location ? 'Update my current location' : 'Use my current location'}</button>
      {location && <p className="nearby-success" role="status">{saved ? '✓ Location saved' : '✓ Location detected — save to confirm'}</p>}
      {!business && <><fieldset className="nearby-radius"><legend>Search radius</legend><div>{[2,5,10].map(k => <label key={k}><input type="radio" name="radius" value={k} checked={radius===k} disabled={busy} onChange={()=>setRadius(k)}/><span>{k} km</span></label>)}</div></fieldset>
      <label className="nearby-consent"><input type="checkbox" checked={enabled} disabled={busy} onChange={e=>setEnabled(e.target.checked)}/> Email me about nearby deals</label></>}
      <button type="button" onClick={save} disabled={busy || !location}>Save &amp; continue</button>
      {saved && <button type="button" className="nearby-remove" onClick={remove} disabled={busy}>Remove saved location{business ? '' : ' and stop emails'}</button>}
    </>}
    {error && <p className="nearby-error" role="alert">{error}</p>}
    <p className="nearby-privacy"><ShieldCheck size={16}/> Your location is only stored when you save. No continuous tracking.</p>
  </section></main>;
}
