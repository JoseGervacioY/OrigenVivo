import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router';
import { LocationIcon, StoreIcon } from '../components/Icons';
import { useStore } from '../context/StoreContext';
import { getGeoapifyApiKey } from '../lib/geoapify';
import type { User } from '../types';

type PhysicalVendor = User & {
  address: string;
  latitude: number;
  longitude: number;
};

function createVendorAvatar(vendor: User, size: number): HTMLElement {
  const avatar = document.createElement('span');
  avatar.setAttribute('aria-hidden', 'true');
  avatar.title = vendor.businessName || vendor.name;
  avatar.style.cssText = [
    `width:${size}px`,
    `height:${size}px`,
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'overflow:hidden',
    'border:3px solid white',
    'border-radius:50%',
    'background:#F0E9DF',
    'box-shadow:0 1px 5px rgba(56,35,19,.55)',
    `font-size:${Math.round(size * 0.55)}px`,
    'line-height:1',
  ].join(';');

  if (!vendor.image) {
    avatar.textContent = '🏪';
    return avatar;
  }

  const image = document.createElement('img');
  image.src = vendor.image;
  image.alt = '';
  image.loading = 'lazy';
  image.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%';
  image.addEventListener(
    'error',
    () => {
      avatar.replaceChildren(document.createTextNode('🏪'));
    },
    { once: true }
  );
  avatar.append(image);
  return avatar;
}

export default function Ubicaciones() {
  const { approvedVendors } = useStore();
  const mapElement = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState('');
  const [mapReady, setMapReady] = useState(false);

  const physicalLocations = useMemo(
    () => approvedVendors.filter((vendor): vendor is PhysicalVendor =>
      vendor.vendorLocationType === 'local_fisico' &&
      Boolean(vendor.address) &&
      typeof vendor.latitude === 'number' &&
      Number.isFinite(vendor.latitude) &&
      typeof vendor.longitude === 'number' &&
      Number.isFinite(vendor.longitude)
    ),
    [approvedVendors]
  );
  const ambulantVendors = useMemo(
    () => approvedVendors.filter(vendor => vendor.vendorLocationType === 'ambulante'),
    [approvedVendors]
  );

  useEffect(() => {
    if (physicalLocations.length === 0 || !mapElement.current) return;

    setMapReady(false);
    setMapError('');

    const apiKey = getGeoapifyApiKey();
    if (!apiKey) {
      setMapError('El mapa no está disponible porque falta configurar VITE_GEOAPIFY_API_KEY.');
      return;
    }

    let active = true;
    let map: import('leaflet').Map | undefined;
    void import('leaflet')
      .then(({ default: L }) => {
        if (!active || !mapElement.current) return;

        const firstLocation = physicalLocations[0];
        const currentMap = L.map(mapElement.current).setView(
          [firstLocation.latitude, firstLocation.longitude],
          physicalLocations.length === 1 ? 15 : 13
        );
        map = currentMap;
        const tiles = L.tileLayer(
          `https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${encodeURIComponent(apiKey)}`,
          {
            maxZoom: 20,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://www.geoapify.com/">Geoapify</a>',
          }
        ).addTo(currentMap);

        tiles.on('tileerror', () => {
          setMapError('Geoapify no pudo cargar el mapa. Verifica la clave y los permisos de Maps API.');
        });

        const bounds = L.latLngBounds([]);
        physicalLocations.forEach(vendor => {
          const position = L.latLng(vendor.latitude, vendor.longitude);
          bounds.extend(position);
          const popup = document.createElement('div');
          popup.style.cssText = 'display:flex;align-items:center;gap:10px;min-width:190px';
          popup.append(createVendorAvatar(vendor, 44));
          const details = document.createElement('div');
          const name = document.createElement('strong');
          const owner = document.createElement('p');
          const address = document.createElement('p');
          name.textContent = vendor.businessName || vendor.name;
          owner.textContent = `Titular: ${vendor.name}`;
          owner.style.cssText = 'margin:3px 0;color:#7A6050;font-size:12px';
          address.textContent = vendor.address;
          address.style.cssText = 'margin:3px 0 0;color:#7A6050;font-size:12px';
          details.append(name, owner, address);
          popup.append(details);
          const iconSize = 44;
          L.marker(position, {
            title: vendor.businessName || vendor.name,
            icon: L.divIcon({
              className: 'vendor-map-div-icon',
              html: createVendorAvatar(vendor, iconSize),
              iconSize: [iconSize, iconSize],
              iconAnchor: [iconSize / 2, iconSize / 2],
            }),
          }).addTo(currentMap).bindPopup(popup);
        });

        if (physicalLocations.length > 1) {
          currentMap.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
        }
        setMapReady(true);
      })
      .catch(error => {
        if (active) {
          setMapError(error instanceof Error ? error.message : 'No se pudo cargar el mapa.');
        }
      });

    return () => {
      active = false;
      map?.remove();
    };
  }, [physicalLocations]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#C45E1A]">Encuentra productos locales</p>
        <h1 className="font-display text-4xl font-bold text-[#2D1F12] mt-1">Ubicaciones</h1>
        <p className="text-[#7A6050] mt-2 max-w-2xl">
          Explora los locales físicos de vendedores aprobados y conoce las comunidades donde trabajan los puestos ambulantes.
        </p>
      </div>

      {physicalLocations.length > 0 ? (
        <section className="bg-white border border-[#D8CCBC] rounded-2xl overflow-hidden shadow-sm mb-10">
          <div className="p-5 border-b border-[#F0E9DF]">
            <h2 className="font-display text-2xl font-bold text-[#2D1F12]">Locales físicos</h2>
            <p className="text-sm text-[#7A6050] mt-1">
              {physicalLocations.length} ubicación{physicalLocations.length === 1 ? '' : 'es'} en el mapa
            </p>
          </div>
          <div className="relative">
            <div ref={mapElement} className="h-[420px] w-full bg-[#F0E9DF]" aria-label="Mapa de locales físicos" />
            {!mapReady && !mapError && (
              <p className="absolute inset-x-4 bottom-4 rounded-lg bg-white/95 p-3 text-sm text-[#4A3020] shadow">
                Cargando mapa de Geoapify…
              </p>
            )}
            {mapError && (
              <p role="alert" className="absolute inset-x-4 bottom-4 rounded-lg bg-white p-3 text-sm text-red-800 shadow">
                {mapError}
              </p>
            )}
          </div>
          <div className="grid md:grid-cols-2 gap-4 p-5">
            {physicalLocations.map(vendor => (
              <article key={vendor.id} className="border border-[#E8DDD0] rounded-xl p-4">
                <h3 className="font-bold text-[#2D1F12]">{vendor.businessName || vendor.name}</h3>
                <p className="text-sm text-[#7A6050] mt-1 flex items-start gap-1.5">
                  <LocationIcon className="w-4 h-4 text-[#C45E1A] flex-shrink-0 mt-0.5" />
                  <span>{vendor.address}</span>
                </p>
                <p className="text-xs text-[#7A6050] mt-1">{vendor.community}</p>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${vendor.latitude}&mlon=${vendor.longitude}#map=18/${vendor.latitude}/${vendor.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-3 text-sm font-semibold text-[#C45E1A] hover:underline"
                >
                  Ver ubicación
                </a>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 text-center mb-10">
          <LocationIcon className="w-8 h-8 text-[#C45E1A] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#2D1F12]">Aún no hay locales físicos en el mapa</h2>
          <p className="text-sm text-[#7A6050] mt-2">
            Los locales aparecerán aquí cuando sus vendedores sean aprobados.
          </p>
        </div>
      )}

      <section>
        <div className="flex items-center gap-2 mb-4">
          <StoreIcon className="w-5 h-5 text-[#C45E1A]" />
          <h2 className="font-display text-2xl font-bold text-[#2D1F12]">Puestos ambulantes</h2>
        </div>
        {ambulantVendors.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ambulantVendors.map(vendor => (
              <article key={vendor.id} className="bg-white border border-[#D8CCBC] rounded-xl p-5">
                <h3 className="font-bold text-[#2D1F12]">{vendor.businessName || vendor.name}</h3>
                <p className="text-sm text-[#7A6050] mt-1 flex items-center gap-1.5">
                  <LocationIcon className="w-4 h-4 text-[#C45E1A]" />
                  {vendor.community || 'Maravatío, Michoacán'}
                </p>
                <p className="text-sm text-[#4A3020] mt-3">
                  {vendor.vendorLocationDescription ||
                    'Ubicación aproximada; consulta con el vendedor para conocer su punto de venta actual.'}
                </p>
                <Link
                  to={`/productor/${vendor.id}`}
                  className="inline-block mt-3 text-sm font-semibold text-[#C45E1A] hover:underline"
                >
                  Ver perfil
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <p className="bg-white border border-[#D8CCBC] rounded-xl p-5 text-sm text-[#7A6050]">
            No hay puestos ambulantes aprobados registrados por el momento.
          </p>
        )}
      </section>
    </div>
  );
}
