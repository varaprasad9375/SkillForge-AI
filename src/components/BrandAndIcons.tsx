import {
  BarChart3,
  Brain,
  Briefcase,
  Cloud,
  Code2,
  Compass,
  Heart,
  KanbanSquare,
  Lightbulb,
  LineChart,
  MessageSquare,
  Palette,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="sf-logo-ring" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#080B14" />
        <rect x="3" y="3" width="58" height="58" rx="13" stroke="url(#sf-logo-ring)" strokeWidth="3" />
        <path d="M18 42L28.5 18H36.5L26 42H18Z" fill="#F8FAFC" />
        <path d="M31.5 34L44.5 22L48 25.5L35 37.5L48 46H40L29.5 38.5L31.5 34Z" fill="#06B6D4" />
        <circle cx="43.5" cy="17" r="3.2" fill="#8B5CF6" />
      </svg>
      {!compact && (
        <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          SkillForge <span className="text-blue-600 dark:text-[#06B6D4]">AI</span>
        </span>
      )}
    </span>
  );
}

export function DomainIcon({ iconKey, className = 'w-5 h-5' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'brain':
      return <Brain className={className} />;
    case 'barChart':
      return <BarChart3 className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'kanban':
      return <KanbanSquare className={className} />;
    case 'messageSquare':
      return <MessageSquare className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'trendingUp':
      return <TrendingUp className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'lineChart':
      return <LineChart className={className} />;
    case 'heart':
      return <Heart className={className} />;
    default:
      return <Code2 className={className} />;
  }
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackLabel,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
}) {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-200 via-slate-100 to-blue-50 dark:from-[#0E1424] dark:via-[#121A2F] dark:to-[#18223A] overflow-hidden">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={className}
        onError={(e) => {
          const target = e.currentTarget;
          target.style.display = 'none';
          const fallback = target.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.style.display = 'flex';
        }}
      />
      <div
        className="hidden absolute inset-0 items-center justify-center p-6 text-center text-sm font-medium text-slate-600 dark:text-slate-300"
      >
        {fallbackLabel}
      </div>
    </div>
  );
}
