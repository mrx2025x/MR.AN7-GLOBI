import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const goldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const countryCoords: Record<string, [number, number]> = {
  'USA': [39.8, -98.5],
  'Indonesia': [-2.5, 118],
  'Greece': [39.0, 21.8],
  'UK': [51.5, -0.1],
  'Japan': [36.2, 138.2],
  'Australia': [-25.3, 133.7],
  'France': [46.6, 2.2],
  'Switzerland': [46.8, 8.2],
  'Canada': [56.1, -106.3],
  'Italy': [41.9, 12.5],
  'Maldives': [3.2, 73.2],
  'Spain': [40.4, -3.7],
  'Germany': [51.2, 10.4],
  'Turkey': [38.9, 35.2],
  'UAE': [23.4, 53.8],
  'Russia': [61.5, 105],
  'Portugal': [39.4, -8.2],
  'Thailand': [15.9, 100.9],
  'Brazil': [-14.2, -51.9],
  'Mexico': [23.6, -102.5],
};

interface MapContentProps {
  properties: any[];
}

const MapContent = ({ properties }: MapContentProps) => {
  const { t, language } = useLanguage();

  const getTitle = (p: any) => p[`title_${language}`] || p.title_en;

  const grouped = properties.reduce((acc, p) => {
    if (!acc[p.country]) acc[p.country] = [];
    acc[p.country].push(p);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <MapContainer
      center={[30, 20]}
      zoom={2}
      scrollWheelZoom={false}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      {Object.entries(grouped).map(([country, props]) => {
        const coords = countryCoords[country];
        if (!coords) return null;
        return (
          <Marker key={country} position={coords} icon={goldIcon}>
            <Popup>
              <div className="min-w-[200px] p-1">
                <h3 className="font-bold text-sm mb-2">{country} — {(props as any[]).length} {t('stats.properties')}</h3>
                {(props as any[]).slice(0, 3).map((p: any) => (
                  <div key={p.id} className="flex items-center gap-2 mb-2 border-b pb-2 last:border-0">
                    <img src={p.images?.[0] || '/placeholder.svg'} alt="" className="w-12 h-12 rounded object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{getTitle(p)}</p>
                      <p className="text-xs text-gray-500">{p.price}</p>
                    </div>
                    <Link to={`/property/${p.id}`}>
                      <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default MapContent;
