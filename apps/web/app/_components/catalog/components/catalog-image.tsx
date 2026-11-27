import Image, { getImageProps, type ImageProps } from 'next/image';
import type { Category } from '../../../_lib/catalog/catalog-schema';

export function CatalogImage({
  image,
  alt,
  ...imageProps
}: Omit<ImageProps, 'src'> & { image: Category['images'][number] }) {
  if (image.variants.length === 0) {
    return <Image {...imageProps} src={image.url} alt={alt} />;
  }

  const urlsByWidth = new Map(
    image.variants.map(({ width, url }) => [width, url])
  );
  const srcSet = Array.from(
    urlsByWidth,
    ([width, url]) => `${url} ${String(width)}w`
  ).join(', ');
  const { props } = getImageProps({
    ...imageProps,
    src: image.url,
    alt,
    unoptimized: true,
  });
  const sizes = imageProps.sizes ?? '100vw';

  // The backend provides the encoded files and their intrinsic widths.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={alt} sizes={sizes} srcSet={srcSet} />;
}
