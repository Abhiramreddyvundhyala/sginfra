import { Link } from 'react-router-dom';
import { Building2, Handshake, Inbox, Sparkles } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { staffPath } from './paths';
import { useStore } from '../store/useStore';

const StatTile = ({
  icon: Icon,
  value,
  label,
  sub,
  to,
}: {
  icon: typeof Building2;
  value: number | string;
  label: string;
  sub: string;
  to: string;
}) => (
  <Link to={to} className="group border border-stone-dark bg-white/60 p-7 transition-colors duration-500 hover:border-gold">
    <Icon size={22} strokeWidth={1.25} className="text-gold" />
    <p className="mt-5 font-serif text-5xl text-ink">{value}</p>
    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal">{label}</p>
    <p className="mt-1 text-[13px] text-charcoal-soft">{sub}</p>
  </Link>
);

export const AdminDashboard = () => {
  const { properties, enquiries } = useStore();
  const own = properties.filter((p) => p.category === 'own').length;
  const partner = properties.filter((p) => p.category === 'partner').length;
  const active = properties.filter((p) => p.published).length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;

  return (
    <AdminShell title="Dashboard">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={Building2} value={properties.length} label="Total Properties" sub={`${active} published`} to={staffPath('properties')} />
        <StatTile icon={Sparkles} value={own} label="Own Projects" sub="SG INFRA Signature" to={staffPath('properties')} />
        <StatTile icon={Handshake} value={partner} label="Partner Projects" sub="Associated developers" to={staffPath('properties')} />
        <StatTile icon={Inbox} value={enquiries.length} label="Enquiries" sub={`${newEnquiries} new`} to={staffPath('enquiries')} />
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <div className="border border-stone-dark bg-white/60 p-7">
          <h2 className="font-serif text-2xl text-ink">Recent Enquiries</h2>
          {enquiries.length === 0 ? (
            <p className="mt-4 text-[14px] text-charcoal-soft">No enquiries yet.</p>
          ) : (
            <ul className="mt-5 divide-y divide-stone">
              {enquiries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{e.name}</p>
                    <p className="text-[12px] text-charcoal-soft">
                      {e.interest} · {new Date(e.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      e.status === 'New'
                        ? 'bg-gold/20 text-gold-dim'
                        : e.status === 'Contacted'
                          ? 'bg-emerald-deep/10 text-emerald-deep'
                          : 'bg-stone text-charcoal-soft'
                    }`}
                  >
                    {e.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to={staffPath('enquiries')} className="link-underline mt-5">
            View all enquiries
          </Link>
        </div>
        <div className="border border-stone-dark bg-white/60 p-7">
          <h2 className="font-serif text-2xl text-ink">Website Notes</h2>
          <ul className="mt-5 space-y-4 text-[14px] leading-[1.7] text-charcoal-soft">
            <li className="border-l-2 border-gold pl-4">
              Every change you make here is reflected on the public site instantly — properties, badges and featured
              sections all read from the same data.
            </li>
            <li className="border-l-2 border-gold pl-4">
              Properties, photos, videos, enquiries, and settings are stored in Supabase. Changes here are what the public website shows.
            </li>
            <li className="border-l-2 border-gold pl-4">
              Unpublished properties stay visible to you in this panel but disappear from the website.
            </li>
          </ul>
        </div>
      </div>
    </AdminShell>
  );
};
