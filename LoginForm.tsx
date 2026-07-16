@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --navy: #1a2e5a;
  --gold: #c9a84c;
  --orange: #c75b12;
}

html,
body {
  background-color: #f3f4f6;
  color: #1f2937;
}

/* Ortak kart ve buton stilleri */
.card {
  @apply bg-white rounded-xl shadow-sm border border-gray-200 p-5;
}
.btn-primary {
  @apply bg-navy text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50;
}
.btn-gold {
  @apply bg-gold text-navy px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50;
}
.btn-ghost {
  @apply px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition text-sm;
}
.input {
  @apply w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy/40;
}
.label {
  @apply block text-sm font-semibold text-gray-700 mb-1;
}
.badge {
  @apply inline-block text-xs font-semibold px-2 py-0.5 rounded-full;
}
