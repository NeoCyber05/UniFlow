import type { ReactNode } from "react";

const Sheet = () => <rect x="90" y="96" width="54" height="46" rx="10" fill="#fff" />;

/** What the mascot holds at each tour step, drawn in its own 160 x 160 space around (117, 119). */
export const TOUR_PROPS = {
  // Chat message with the deadline highlighted.
  capture: (
    <>
      <path d="M100 94h34a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10h-6l2 9-12-9h-18a10 10 0 0 1-10-10v-22a10 10 0 0 1 10-10Z" fill="#fff" />
      <path d="M99 104h26M99 126h18" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <rect x="96" y="109.5" width="42" height="11" rx="3" fill="#fde047" />
      <path d="M100 115h33" stroke="#854d0e" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  // Date sheet, checked.
  review: (
    <>
      <Sheet />
      <path d="M100 96h34a10 10 0 0 1 10 10v2H90v-2a10 10 0 0 1 10-10Z" fill="#ef4444" />
      <path d="M104 92v8M130 92v8" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
      <path d="M99 118h.01M111 118h.01M123 118h.01M135 118h.01M99 130h.01M111 130h.01" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      <circle cx="134" cy="133" r="12" fill="#10b981" stroke="#fff" strokeWidth="3" />
      <path d="m128.5 133 4 4 7-7.5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // Two day columns joined by an arrow, like the arranged graph page.
  plan: (
    <>
      <Sheet />
      <path d="M101 107h7M101 119h7M101 131h7" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" />
      <path d="M127 107h7" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
      <path d="M127 119h7" stroke="#10b981" strokeWidth="8" strokeLinecap="round" />
      <path d="M113 131c6 0 1-24 7-24m-3-3.5 3.5 3.5-3.5 3.5" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  mail: (
    <>
      <Sheet />
      <path d="M95 137v-32l22 17 22-17v32" stroke="#ea4335" strokeWidth="7" strokeLinejoin="round" />
      <path d="M95 137v-30" stroke="#4285f4" strokeWidth="7" strokeLinecap="round" />
      <path d="M139 137v-30" stroke="#34a853" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  // Ranked list, most urgent first.
  priority: (
    <>
      <Sheet />
      <path d="M100 107h.01" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
      <path d="M100 119h.01" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" />
      <path d="M100 131h.01" stroke="#2563eb" strokeWidth="9" strokeLinecap="round" />
      <path d="M111 107h24" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
      <path d="M111 119h17M111 131h11" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  schedule: (
    <>
      <circle cx="117" cy="119" r="25" fill="#fff" />
      <circle cx="117" cy="119" r="20.5" stroke="#dbeafe" strokeWidth="4" />
      <path d="M117 119l9 6" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
      <path className="tour-hand" d="M117 119v-14" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="117" cy="119" r="3" fill="#1e293b" />
    </>
  ),
} satisfies Record<string, ReactNode>;

/** One of those props on its own. */
export const TourChip = ({ prop }: { prop: keyof typeof TOUR_PROPS }) => (
  <svg className="tour-chip" viewBox="88 91 58 54" fill="none" aria-hidden="true">
    {TOUR_PROPS[prop]}
  </svg>
);
