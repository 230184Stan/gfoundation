import type { Partner } from '@/lib/types';

const isWebUrl = (u: string | null): u is string => !!u && /^https?:\/\//i.test(u);

export default function PartnerCard({ partner }: { partner: Partner }) {
  const href = isWebUrl(partner.website_url) ? partner.website_url : null;
  const body = (
    <>
      {partner.logo_url ? (
        <img src={partner.logo_url} alt="" className="partner-logo" loading="lazy" />
      ) : (
        <div className="partner-logo partner-initial" aria-hidden="true">
          {partner.name.trim().charAt(0).toUpperCase()}
        </div>
      )}
      <h3 className="partner-name">{partner.name}</h3>
      <span className="partner-kind">{partner.kind === 'individual' ? 'Person' : 'Organization'}</span>
      {partner.about && <p className="partner-about">{partner.about}</p>}
      {href && <span className="partner-link">Visit website &rarr;</span>}
    </>
  );
  return href ? (
    <a className="partner-card" href={href} target="_blank" rel="noopener noreferrer">{body}</a>
  ) : (
    <div className="partner-card">{body}</div>
  );
}
