import type { Metadata } from 'next';
import Gallery from '@/components/Gallery';
import PageHero from '@/components/PageHero';
import TeamCard from '@/components/TeamCard';
import { getObjectives, getSettings, getTeam } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'About Us' };

export default async function AboutPage() {
  const [{ about }, team, objectives] = await Promise.all([getSettings(), getTeam(), getObjectives()]);
  const executives = team.filter((m) => m.group_name === 'executive');
  const training = team.filter((m) => m.group_name === 'training');
  const donation = team.filter((m) => m.group_name === 'donation_awareness');

  return (
    <>
      <PageHero page="about" variant="about-hero" />

      <section className="section">
        <div className="container two-col">
          <div>
            <h2>Our Vision</h2>
            <p>{about.vision}</p>
            <h2 style={{ marginTop: '2rem' }}>Our Mission</h2>
            <p>{about.mission}</p>
            <h2 style={{ marginTop: '2rem' }}>Our Location</h2>
            <p>{about.location_text}</p>
          </div>
          <div>
            <img src="/assets/logo.png" alt="Gamuna Foundation" className="about-logo" />
          </div>
        </div>
      </section>

      {objectives.length > 0 && (
        <section className="section objectives-section" id="objectives">
          <div className="container">
            <h2 className="section-title">Our Objectives</h2>
            <div className="objectives-grid">
              {objectives.map((o, i) => (
                <div className="program-item" key={o.id}>
                  <div className="program-num">{String(i + 1).padStart(2, '0')}</div>
                  <div className="program-body">
                    <h3>{o.title}</h3>
                    <p>{o.description}</p>
                    <Gallery images={o.image_urls} label={o.title} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {executives.length > 0 && (
        <section className="section team-section" id="team">
          <div className="container">
            <h2 className="section-title">Executive Team</h2>
            <div className="team-cards-grid">
              {executives.map((m) => <TeamCard key={m.id} member={m} />)}
            </div>
          </div>
        </section>
      )}

      {training.length > 0 && (
        <section className="section committee-section">
          <div className="container">
            <h2 className="section-title">Training Committee</h2>
            <div className="team-cards-grid committee-grid">
              {training.map((m) => <TeamCard key={m.id} member={m} />)}
            </div>
          </div>
        </section>
      )}

      {donation.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">Donation Drive &amp; Awareness Committee</h2>
            <div className="team-cards-grid">
              {donation.map((m) => <TeamCard key={m.id} member={m} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
