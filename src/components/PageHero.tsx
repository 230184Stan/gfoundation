import BannerSlides from './BannerSlides';
import { getBanner } from '@/lib/data';
import type { BannerPage } from '@/lib/types';

/**
 * Banner at the top of the inner pages. The wording and the slideshow
 * images both come from the admin dashboard (Banners tab).
 */
export default async function PageHero({
  page,
  variant,
}: {
  page: Exclude<BannerPage, 'home'>;
  variant?: 'about-hero' | 'programs-hero';
}) {
  const { images, interval, text } = await getBanner(page);

  return (
    <section className={`page-hero${variant ? ` ${variant}` : ''}`}>
      <BannerSlides images={images} intervalSeconds={interval} />
      <div className="container">
        <h1>{text?.title}</h1>
        <p>{text?.subtitle}</p>
      </div>
    </section>
  );
}
