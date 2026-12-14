import Link from 'next/link';
import type { TeamMember } from '@/lib/types';

export default function TeamCard({ member }: { member: TeamMember }) {
  const hasProfile = Boolean(member.bio || member.expertise || member.contact_email || member.link_url);
  const card = (
    <>
      <div className="member-photo-wrap">
        <img
          src={member.photo_url || '/assets/team/placeholder.png'}
          alt={member.name}
          className="member-photo"
          loading="lazy"
        />
      </div>
      <div className="member-info">
        <div className="member-role">{member.role}</div>
        <div className="member-name">{member.name}</div>
        {hasProfile && <div className="member-more">View profile &rarr;</div>}
      </div>
    </>
  );
  return hasProfile ? (
    <Link href={`/about/team/${member.id}`} className="team-member-card has-profile">{card}</Link>
  ) : (
    <div className="team-member-card">{card}</div>
  );
}
