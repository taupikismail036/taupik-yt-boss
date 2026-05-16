// Centralized font catalog. Loads Google Fonts dynamically and exposes
// a curated list of 60+ display/modern/serif/handwriting/mono families.

export interface FontOption {
  value: string;
  label: string;
  category: 'Modern' | 'Display' | 'Serif' | 'Handwriting' | 'Mono' | 'Decorative';
  google?: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  // System / safe
  { value: 'Inter', label: 'Inter', category: 'Modern', google: true },
  { value: 'Arial', label: 'Arial', category: 'Modern' },
  { value: 'Helvetica', label: 'Helvetica', category: 'Modern' },
  { value: 'Georgia', label: 'Georgia', category: 'Serif' },
  { value: '"Times New Roman"', label: 'Times', category: 'Serif' },
  { value: 'Impact', label: 'Impact', category: 'Display' },
  { value: '"Courier New"', label: 'Courier', category: 'Mono' },
  { value: 'Verdana', label: 'Verdana', category: 'Modern' },
  { value: '"Trebuchet MS"', label: 'Trebuchet', category: 'Modern' },

  // Modern sans
  { value: 'Poppins', label: 'Poppins', category: 'Modern', google: true },
  { value: 'Montserrat', label: 'Montserrat', category: 'Modern', google: true },
  { value: 'Roboto', label: 'Roboto', category: 'Modern', google: true },
  { value: '"Roboto Condensed"', label: 'Roboto Condensed', category: 'Modern', google: true },
  { value: 'Raleway', label: 'Raleway', category: 'Modern', google: true },
  { value: 'Oswald', label: 'Oswald', category: 'Modern', google: true },
  { value: '"Work Sans"', label: 'Work Sans', category: 'Modern', google: true },
  { value: 'Lato', label: 'Lato', category: 'Modern', google: true },
  { value: '"Open Sans"', label: 'Open Sans', category: 'Modern', google: true },
  { value: 'Nunito', label: 'Nunito', category: 'Modern', google: true },
  { value: '"DM Sans"', label: 'DM Sans', category: 'Modern', google: true },
  { value: '"Plus Jakarta Sans"', label: 'Plus Jakarta', category: 'Modern', google: true },
  { value: '"Space Grotesk"', label: 'Space Grotesk', category: 'Modern', google: true },
  { value: 'Manrope', label: 'Manrope', category: 'Modern', google: true },
  { value: 'Outfit', label: 'Outfit', category: 'Modern', google: true },

  // Display / Headline
  { value: '"Bebas Neue"', label: 'Bebas Neue', category: 'Display', google: true },
  { value: '"Anton"', label: 'Anton', category: 'Display', google: true },
  { value: '"Archivo Black"', label: 'Archivo Black', category: 'Display', google: true },
  { value: '"Black Ops One"', label: 'Black Ops One', category: 'Display', google: true },
  { value: 'Righteous', label: 'Righteous', category: 'Display', google: true },
  { value: 'Bungee', label: 'Bungee', category: 'Display', google: true },
  { value: '"Bungee Shade"', label: 'Bungee Shade', category: 'Display', google: true },
  { value: 'Audiowide', label: 'Audiowide', category: 'Display', google: true },
  { value: 'Orbitron', label: 'Orbitron', category: 'Display', google: true },
  { value: '"Russo One"', label: 'Russo One', category: 'Display', google: true },
  { value: 'Stalinist One', label: 'Stalinist One', category: 'Display', google: true },
  { value: '"Faster One"', label: 'Faster One', category: 'Display', google: true },
  { value: '"Press Start 2P"', label: 'Press Start 2P', category: 'Display', google: true },
  { value: 'VT323', label: 'VT323', category: 'Display', google: true },
  { value: '"Major Mono Display"', label: 'Major Mono', category: 'Mono', google: true },
  { value: '"Monoton"', label: 'Monoton', category: 'Display', google: true },
  { value: '"Rubik Mono One"', label: 'Rubik Mono', category: 'Display', google: true },
  { value: '"Titan One"', label: 'Titan One', category: 'Display', google: true },
  { value: '"Alfa Slab One"', label: 'Alfa Slab One', category: 'Display', google: true },
  { value: '"Fjalla One"', label: 'Fjalla One', category: 'Display', google: true },

  // Serif
  { value: 'Playfair Display', label: 'Playfair Display', category: 'Serif', google: true },
  { value: '"Cormorant Garamond"', label: 'Cormorant', category: 'Serif', google: true },
  { value: '"Libre Baskerville"', label: 'Libre Baskerville', category: 'Serif', google: true },
  { value: 'Merriweather', label: 'Merriweather', category: 'Serif', google: true },
  { value: '"PT Serif"', label: 'PT Serif', category: 'Serif', google: true },
  { value: '"DM Serif Display"', label: 'DM Serif Display', category: 'Serif', google: true },
  { value: '"Abril Fatface"', label: 'Abril Fatface', category: 'Serif', google: true },
  { value: 'Lora', label: 'Lora', category: 'Serif', google: true },
  { value: '"EB Garamond"', label: 'EB Garamond', category: 'Serif', google: true },

  // Handwriting / Script
  { value: '"Dancing Script"', label: 'Dancing Script', category: 'Handwriting', google: true },
  { value: 'Pacifico', label: 'Pacifico', category: 'Handwriting', google: true },
  { value: '"Great Vibes"', label: 'Great Vibes', category: 'Handwriting', google: true },
  { value: 'Satisfy', label: 'Satisfy', category: 'Handwriting', google: true },
  { value: 'Caveat', label: 'Caveat', category: 'Handwriting', google: true },
  { value: '"Permanent Marker"', label: 'Permanent Marker', category: 'Handwriting', google: true },
  { value: 'Kalam', label: 'Kalam', category: 'Handwriting', google: true },
  { value: '"Shadows Into Light"', label: 'Shadows Into Light', category: 'Handwriting', google: true },
  { value: 'Sacramento', label: 'Sacramento', category: 'Handwriting', google: true },
  { value: '"Indie Flower"', label: 'Indie Flower', category: 'Handwriting', google: true },
  { value: '"Homemade Apple"', label: 'Homemade Apple', category: 'Handwriting', google: true },

  // Mono
  { value: '"JetBrains Mono"', label: 'JetBrains Mono', category: 'Mono', google: true },
  { value: '"Fira Code"', label: 'Fira Code', category: 'Mono', google: true },
  { value: '"Space Mono"', label: 'Space Mono', category: 'Mono', google: true },
  { value: '"IBM Plex Mono"', label: 'IBM Plex Mono', category: 'Mono', google: true },

  // Decorative
  { value: '"Lobster"', label: 'Lobster', category: 'Decorative', google: true },
  { value: '"Creepster"', label: 'Creepster', category: 'Decorative', google: true },
  { value: '"Pirata One"', label: 'Pirata One', category: 'Decorative', google: true },
  { value: '"Cinzel"', label: 'Cinzel', category: 'Decorative', google: true },
  { value: '"Cinzel Decorative"', label: 'Cinzel Decorative', category: 'Decorative', google: true },
  { value: 'Iceberg', label: 'Iceberg', category: 'Decorative', google: true },
];

// Build the Google Fonts URL with selected weights to keep payload moderate.
function buildGoogleFontsUrl(): string {
  const families = FONT_OPTIONS.filter((f) => f.google).map((f) => {
    // unwrap quotes if present
    const name = f.value.replace(/^"|"$/g, '');
    return `family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@300;400;500;600;700;800;900`;
  });
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

let loaded = false;
export function ensureFontsLoaded() {
  if (loaded) return;
  if (typeof document === 'undefined') return;
  // Preconnect for performance
  const pre1 = document.createElement('link');
  pre1.rel = 'preconnect';
  pre1.href = 'https://fonts.googleapis.com';
  document.head.appendChild(pre1);
  const pre2 = document.createElement('link');
  pre2.rel = 'preconnect';
  pre2.href = 'https://fonts.gstatic.com';
  pre2.crossOrigin = 'anonymous';
  document.head.appendChild(pre2);

  const link = document.createElement('link');
  link.id = 'google-fonts-link';
  link.rel = 'stylesheet';
  link.href = buildGoogleFontsUrl();
  document.head.appendChild(link);
  loaded = true;
}

// Convenience grouped list for Select component (label prefixed with category).
export function getFontOptionsForSelect(): { value: string; label: string }[] {
  return FONT_OPTIONS.map((f) => ({ value: f.value, label: `${f.label} — ${f.category}` }));
}
