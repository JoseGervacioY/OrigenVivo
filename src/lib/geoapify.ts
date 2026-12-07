export type Coordinates = {
  latitude: number;
  longitude: number;
};

type GeoapifyAddress = {
  formatted?: string;
  housenumber?: string;
  street?: string;
  suburb?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state?: string;
  postcode?: string;
};

type GeocodeResponse = {
  results?: Array<GeoapifyAddress & { lat?: number; lon?: number }>;
  features?: Array<{ properties?: GeoapifyAddress & { lat?: number; lon?: number } }>;
};

export function getGeoapifyApiKey(): string {
  return import.meta.env.VITE_GEOAPIFY_API_KEY?.trim() || '';
}

export async function geocodeAddress(address: string): Promise<Coordinates> {
  const apiKey = getGeoapifyApiKey();
  if (!apiKey) {
    throw new Error(
      'Geoapify no está configurado. Agrega VITE_GEOAPIFY_API_KEY para registrar un local físico.'
    );
  }

  const params = new URLSearchParams({
    text: `${address}, Maravatío, Michoacán, México`,
    format: 'json',
    filter: 'countrycode:mx',
    lang: 'es',
    limit: '1',
    apiKey,
  });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/search?${params}`);
  if (!response.ok) {
    throw new Error('Geoapify rechazó la solicitud. Verifica la clave de API y sus permisos.');
  }

  const result = await response.json() as GeocodeResponse;
  const location = result.results?.[0] || result.features?.[0]?.properties;
  if (
    typeof location?.lat !== 'number' ||
    !Number.isFinite(location.lat) ||
    typeof location.lon !== 'number' ||
    !Number.isFinite(location.lon)
  ) {
    throw new Error('No encontramos esa dirección en Geoapify. Verifica la calle, número y comunidad.');
  }

  return { latitude: location.lat, longitude: location.lon };
}

export async function reverseGeocode({ latitude, longitude }: Coordinates): Promise<string> {
  const apiKey = getGeoapifyApiKey();
  if (!apiKey) {
    throw new Error(
      'Geoapify no está configurado. Agrega VITE_GEOAPIFY_API_KEY para buscar la dirección.'
    );
  }

  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: 'json',
    lang: 'es',
    apiKey,
  });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${params}`);
  if (!response.ok) {
    throw new Error('Geoapify no pudo buscar la dirección de este punto. Verifica la clave y sus permisos.');
  }

  const result = await response.json() as GeocodeResponse;
  const location = result.results?.[0] || result.features?.[0]?.properties;
  const address =
    location?.formatted ||
    [
      location?.housenumber,
      location?.street,
      location?.suburb || location?.city || location?.municipality || location?.county,
      location?.state,
      location?.postcode,
    ]
      .filter(Boolean)
      .join(', ');

  if (!address) {
    throw new Error('No encontramos una dirección para este punto. Puedes escribirla manualmente.');
  }

  return address;
}
