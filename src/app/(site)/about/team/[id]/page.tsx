import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTeamMember } from '@/lib/data';
import { TEAM_GROUP_LABELS } from '@/lib/types';

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const m = await getTeamMember(id);
  return { title: m ? `${m.name} — ${m.role}` : 'Team member' };
}

const isWebUrl = (u: string | null): u is string => !!u && /^https?:\/\//i.test(u);
const isEmail = (e: string | null): e is string => !!e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default async function TeamMemberPage({ params }: Props) {
  const { id } = await params;
  const m = await getTeamMember(id);
  if (!m) notFound();

  const skills = (m.expertise ?? '').split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <section className="section profile-section">
      <div className="container profile-wrap">
        <Link href="/about#team" className="profile-back">&larr; Back to the team</Link>
        <div className="profile-head">
          <img
            src={m.photo_url || '/assets/team/placeholder.png'}
            alt={m.name}
            className="profile-photo"
          />
          <div>
            <div className="member-role">{m.role}</div>
            <h1 className="profile-name">{m.name}</h1>
            <div className="profile-group">
              {TEAM_GROUP_LABELS[m.group_name] ?? 'Team'}
            </div>
          </div>
        </div>

        {m.bio && (
          <div className="profile-block">
            <h2>About</h2>
            <p className="profile-bio">{m.bio}</p>
          </div>
        )}

        {skills.length > 0 && (
          <div className="profile-block">
            <h2>Skills &amp; interests</h2>
            <ul className="profile-tags">
              {skills.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        )}

        {(isEmail(m.contact_email) || isWebUrl(m.link_url)) && (
          <div className="profile-block">
            <h2>Get in touch</h2>
            <p className="profile-links">
              {isEmail(m.contact_email) && <a href={`mailto:${m.contact_email}`}>{m.contact_email}</a>}
              {isWebUrl(m.link_url) && (
                <a href={m.link_url} target="_blank" rel="noopener noreferrer">Website / LinkedIn &rarr;</a>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
