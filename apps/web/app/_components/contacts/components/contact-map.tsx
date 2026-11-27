import type { Contacts } from '../../../_lib/contacts/contacts-schema';
import { ContactMapFrame } from './contact-map-frame';

export function ContactMap({
  latitude: latitudeValue,
  longitude: longitudeValue,
}: Pick<Contacts, 'latitude' | 'longitude'>) {
  const rawLatitude = latitudeValue?.toString().trim() ?? '';
  const rawLongitude = longitudeValue?.toString().trim() ?? '';
  if (rawLatitude === '' || rawLongitude === '') return null;

  const latitude = Number(rawLatitude);
  const longitude = Number(rawLongitude);
  if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) return null;

  const point = [longitude, latitude].join(',');
  const mapParams = new URLSearchParams({
    ll: point,
    pt: `${point},pm2rdm`,
    z: '16',
  });

  return (
    <ContactMapFrame
      src={`https://yandex.ru/map-widget/v1/?${mapParams.toString()}`}
    />
  );
}
