import Link from 'next/link';
import type { TeamMember } from '@/lib/types';

export default function TeamCard({ member }: { member: TeamMember }) {
  const hasProfile = Boolean(member.bio || member.expertise || member.contact_email || member.link_url);
  const photo = (
    <img
      src={member.photo_url || '/assets/team/placeholder.png'}
      alt={member.name}
      className="member-photo"
      loading="lazy"
    />
  );
  return (
    <div className="team-member-card">
      {hasProfile ? (
        <Link
          href={`/about/team/${member.id}`}
          className="member-photo-wrap member-photo-link"
          aria-label={`View ${member.name}'s profile`}
          title="View profile"
        >
          {photo}
        </Link>
      ) : (
        <div className="member-photo-wrap">{photo}</div>
      )}
      <div className="member-info">
        <div className="member-role">{member.role}</div>
        <div className="member-name">{member.name}</div>
      </div>
    </div>
  );
}
