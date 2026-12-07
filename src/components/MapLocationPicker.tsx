import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { getGeoapifyApiKey, reverseGeocode, type Coordinates } from '../lib/geoapify';

type Leaflet = typeof import('leaflet');

interface MapLocationPickerProps {
  selectedLocation: Coordinates | null;
  onSelectLocation: (coordinates: Coordinates, address?: string) => void;
}

const MARAVATIO_CENTER: [number, number] = [19.8917, -100.4494];

export default function MapLocationPicker({
  selectedLocation,
  onSelectLocation,
}: MapLocationPickerProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const leaflet = useRef<Leaflet | null>(null);
  const map = useRef<import('leaflet').Map | null>(null);
  const marker = useRef<import('leaflet').Marker | null>(null);
  const onSelectLocationRef = useRef(onSelectLocation);
  const requestSequence = useRef(0);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [error, setError] = useState('');
  const [selectionMessage, setSelectionMessage] = useState('');

  useEffect(() => {
    onSelectLocationRef.current = onSelectLocation;
  }, [onSelectLocation]);

  useEffect(() => {
    const apiKey = getGeoapifyApiKey();
    if (!apiKey) {
      setError('Geoapify no está configurado. No se puede cargar el mapa.');
      return;
    }

    let active = true;
    let tileLayer: import('leaflet').TileLayer | undefined;

    void import('leaflet')
      .then(({ default: L }) => {
        if (!active || !mapElement.current) return;

        leaflet.current = L;
        const currentMap = L.map(mapElement.current, { scrollWheelZoom: false }).setView(
          MARAVATIO_CENTER,
          14
        );
        map.current = currentMap;
        tileLayer = L.tileLayer(
          `https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${encodeURIComponent(apiKey)}`,
          {
            maxZoom: 20,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://www.geoapify.com/">Geoapify</a>',
          }
        ).addTo(currentMap);

        tileLayer.on('tileerror', () => {
          if (active) {
            setError('No se pudo cargar el mapa. Verifica la clave de Geoapify y sus permisos.');
          }
        });

        const selectPoint = async (point: import('leaflet').LatLng) => {
          const sequence = ++requestSequence.current;
          const coordinates = { latitude: point.lat, longitude: point.lng };
          const currentLeaflet = leaflet.current;
          if (!currentLeaflet || !map.current) return;

          if (marker.current) {
            marker.current.setLatLng(point);
          } else {
            marker.current = currentLeaflet.marker(point, {
              icon: currentLeaflet.divIcon({
                className: 'registration-map-marker',
                html: '<span style="display:block;width:20px;height:20px;border:3px solid white;border-radius:50%;background:#C45E1A;box-shadow:0 1px 5px #382313"></span>',
                iconSize: [20, 20],
                iconAnchor: [10, 10],
              }),
            }).addTo(map.current);
          }

          onSelectLocationRef.current(coordinates, '');
          setLoadingAddress(true);
          setError('');
          setSelectionMessage('Buscando la dirección del punto seleccionado…');

          try {
            const address = await reverseGeocode(coordinates);
            if (!active || sequence !== requestSequence.current) return;
            onSelectLocationRef.current(coordinates, address);
            setSelectionMessage('Punto seleccionado. Revisa o completa la dirección.');
          } catch (selectionError) {
            if (!active || sequence !== requestSequence.current) return;
            setError(
              selectionError instanceof Error
                ? selectionError.message
                : 'No se pudo buscar la dirección de este punto.'
            );
            setSelectionMessage('Punto seleccionado. Escribe la dirección completa manualmente.');
          } finally {
            if (active && sequence === requestSequence.current) {
              setLoadingAddress(false);
            }
          }
        };

        currentMap.on('click', event => {
          void selectPoint(event.latlng);
        });

        if (selectedLocation) {
          void selectPoint(L.latLng(selectedLocation.latitude, selectedLocation.longitude));
        }
      })
      .catch(loadError => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el mapa.');
        }
      });

    return () => {
      active = false;
      requestSequence.current += 1;
      map.current?.remove();
      map.current = null;
      marker.current = null;
      leaflet.current = null;
      tileLayer?.remove();
    };
  }, []);

  useEffect(() => {
    const L = leaflet.current;
    const currentMap = map.current;
    if (!L || !currentMap) return;

    if (!selectedLocation) {
      marker.current?.remove();
      marker.current = null;
      setSelectionMessage('');
      return;
    }

    const point = L.latLng(selectedLocation.latitude, selectedLocation.longitude);
    if (marker.current) {
      marker.current.setLatLng(point);
    } else {
      marker.current = L.marker(point, {
        icon: L.divIcon({
          className: 'registration-map-marker',
          html: '<span style="display:block;width:20px;height:20px;border:3px solid white;border-radius:50%;background:#C45E1A;box-shadow:0 1px 5px #382313"></span>',
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        }),
      }).addTo(currentMap);
    }
  }, [selectedLocation]);

  return (
    <div>
      <div
        ref={mapElement}
        className="h-64 w-full rounded-lg border border-[#D8CCBC] bg-[#F0E9DF]"
        aria-label="Minimapa para seleccionar la ubicación del local en Maravatío"
      />
      <p className="mt-2 text-xs text-[#7A6050]">
        Haz clic en el mapa para marcar el local. Puedes mover el punto haciendo otro clic.
      </p>
      {loadingAddress && (
        <p className="mt-1 text-xs text-[#7A6050]" role="status">
          Buscando dirección…
        </p>
      )}
      {selectionMessage && !loadingAddress && (
        <p className="mt-1 text-xs text-[#4A3020]" role="status">
          {selectionMessage}
        </p>
      )}
      {error && (
        <p className="mt-2 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
