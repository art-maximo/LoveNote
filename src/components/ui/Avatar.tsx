interface AvatarProps {
  name: string;
  // "me" = você (rosa), "partner" = a outra pessoa (cinza-ameixa)
  tone: 'me' | 'partner';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  // Mostra um pontinho verde de "online"
  online?: boolean;
  className?: string;
}

const SIZES = {
  xs: 'h-6 w-6 text-[0.625rem]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

const TONES = {
  me: 'bg-linear-to-br from-rose-400 to-rose-600 text-white',
  partner: 'bg-linear-to-br from-stone-500 to-stone-700 text-stone-100',
};

// Círculo com as duas primeiras letras do nome (ex.: "AR").
export function Avatar({ name, tone, size = 'md', online = false, className = '' }: AvatarProps) {
  const initials = name.trim().slice(0, 2).toUpperCase();

  return (
    <span
      title={name}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide ${SIZES[size]} ${TONES[tone]} ${className}`}
    >
      <span aria-hidden="true">{initials}</span>
      <span className="sr-only">{name}</span>
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-stone-950"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

interface AvatarStackProps {
  me: string;
  partner?: string | null;
  partnerOnline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

// Dois círculos sobrepostos: vocês dois.
export function AvatarStack({ me, partner = null, partnerOnline = false, size = 'md' }: AvatarStackProps) {
  const ring = 'ring-2 ring-stone-100 dark:ring-stone-950';
  return (
    <div className="flex -space-x-2.5">
      <Avatar name={me} tone="me" size={size} className={ring} />
      {partner && (
        <Avatar name={partner} tone="partner" size={size} online={partnerOnline} className={ring} />
      )}
    </div>
  );
}