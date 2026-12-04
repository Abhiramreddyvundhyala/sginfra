import { PROPERTY_TYPES, type Property, type PropertyType } from '../data/types';
import { formatPrice } from './utils';

export interface ChatReply {
  text: string;
  properties: Property[];
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const detectType = (q: string): PropertyType | '' => {
  if (/under construction/.test(q) && /flat|apartment/.test(q)) return 'Under Construction Flats';
  if (/open plot|\bplots?\b/.test(q)) return 'Open Plots';
  if (/independent house|\bhouses?\b/.test(q)) return 'Independent Houses';
  if (/villa/.test(q)) return 'Premium Villas';
  if (/invest/.test(q)) return 'Property Investment Opportunities';
  if (/apartment/.test(q)) return 'Apartments';
  if (/flat/.test(q)) return 'Flats';
  return '';
};

const nameScore = (q: string, name: string) => {
  const n = norm(name);
  if (q.includes(n)) return 1;
  const words = n.split(' ').filter((w) => w.length > 2 && w !== 'sg');
  if (!words.length) return 0;
  return words.filter((w) => q.includes(w)).length / words.length;
};

const detail = (p: Property) => {
  const partner = p.category === 'partner' && p.developerName ? ` Partner project with ${p.developerName}.` : ' An SG INFRA development.';
  const size = p.sizeRange ? ` Size: ${p.sizeRange}.` : '';
  const config = p.configuration ? ` Configuration: ${p.configuration}.` : '';
  const sold = p.sold ? ' This property is sold.' : '';
  return `${p.name} is listed as ${p.type} in ${p.area}, ${p.city}. Status: ${p.status}. Starting from ${formatPrice(p.priceFrom)}.${size}${config}${partner}${sold} ${p.shortDesc}`;
};

export const answerPropertyQuestion = (raw: string, properties: Property[]): ChatReply => {
  const q = norm(raw);
  const published = properties.filter((p) => p.published);

  if (!q || /^(hi|hello|hey|help|start)$/.test(q)) {
    return {
      text: `I can share the details of properties listed with SG INFRA PROJECTS in Hyderabad and Nirmal. Ask about a type, a city, or a project name.\n\nTypes: ${PROPERTY_TYPES.join(', ')}.`,
      properties: [],
    };
  }

  const named = published
    .map((p) => ({ p, score: nameScore(q, p.name) }))
    .filter((x) => x.score >= 0.5)
    .sort((a, b) => b.score - a.score);

  if (named[0] && named[0].score >= 0.66) {
    return { text: detail(named[0].p), properties: [named[0].p] };
  }

  const type = detectType(q);
  const city = q.includes('hyderabad') ? 'Hyderabad' : q.includes('nirmal') ? 'Nirmal' : '';
  const broad = /\b(all|every|list|show|what|which|available|properties|projects|details)\b/.test(q);

  let matches = published;
  if (type) matches = matches.filter((p) => p.type === type);
  if (city) matches = matches.filter((p) => p.city.toLowerCase() === city.toLowerCase());

  if (!type && !city) {
    if (!broad) {
      const words = q.split(' ').filter((w) => w.length > 3);
      matches = published.filter((p) => {
        const hay = norm(`${p.name} ${p.area} ${p.city} ${p.type} ${p.shortDesc} ${p.developerName ?? ''}`);
        return words.some((w) => hay.includes(w));
      });
    }
  }

  if (matches.length === 0) {
    return {
      text: `I don't have a listing that matches that. SG INFRA PROJECTS operates in Hyderabad and Nirmal. Property types: ${PROPERTY_TYPES.join(', ')}.`,
      properties: [],
    };
  }

  const shown = matches.slice(0, 4);
  const labels: Record<PropertyType, [string, string]> = {
    'Open Plots': ['open plot', 'open plots'],
    Flats: ['flat', 'flats'],
    Apartments: ['apartment', 'apartments'],
    'Under Construction Flats': ['under-construction flat', 'under-construction flats'],
    'Independent Houses': ['independent house', 'independent houses'],
    'Premium Villas': ['premium villa', 'premium villas'],
    'Property Investment Opportunities': ['property investment opportunity', 'property investment opportunities'],
  };
  const count = matches.length;
  const verb = count === 1 ? 'is' : 'are';
  const subject = type
    ? `${count} ${count === 1 ? labels[type][0] : labels[type][1]}`
    : `${count} ${count === 1 ? 'listing' : 'listings'}`;
  const place = city ? ` in ${city}` : '';
  const lead = `Here ${verb} ${subject}${place}.`;
  const more = count > shown.length ? ` Showing ${shown.length}. Ask for Hyderabad or Nirmal to narrow this down.` : '';

  return { text: `${lead}${more}`, properties: shown };
};

export const CHAT_PROMPTS = [
  'Open plots in Nirmal',
  'Flats in Hyderabad',
  'Under construction flats',
  'Premium villas',
  'Investment opportunities',
];
