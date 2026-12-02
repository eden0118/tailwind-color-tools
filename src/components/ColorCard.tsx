import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Clipboard } from 'lucide-react';
import { useCopyFeedback } from '@/hooks/useCopyFeedback';
import type { CopyTarget } from '@/hooks/useCopyFeedback';
import type { ColorValue } from '@/types';
import { formatRgb } from '@/utils/colorUtils';

interface ColorCardProps {
  color: ColorValue;
  className?: string;
  distance?: number;
  isClosest?: boolean;
}

const ColorCard = memo<ColorCardProps>(({ color, className, distance, isClosest }) => {
  const { t } = useTranslation();
  const { copied, copy } = useCopyFeedback();
  const { r, g, b } = color.rgb;
  const textColor = (r * 299 + g * 587 + b * 114) / 1000 >= 128 ? 'text-black' : 'text-white';
  const formats: ReadonlyArray<{ target: CopyTarget; text: string }> = [
    { target: 'hex', text: color.hex },
    { target: 'rgb', text: `rgb(${formatRgb(color.rgb)})` },
    { target: 'oklch', text: color.oklch },
  ];

  return (
    <div
      className={`relative flex min-w-max gap-4 rounded-xl p-4 transition-all duration-300 hover:-translate-y-1 md:items-center ${
        isClosest
          ? 'bg-background-secondary ring-accent/70 scale-[1.02] shadow-lg ring-2'
          : 'bg-background-secondary/50 hover:bg-background-secondary'
      }`}
    >
      <div
        className="flex min-h-max w-16 shrink-0 items-center justify-center rounded-lg shadow-inner md:h-24 md:w-24"
        style={{ backgroundColor: color.hex }}
        role="img"
        aria-label={`Color preview: ${color.hex}`}
      >
        {isClosest && (
          <span
            className={`rounded-full bg-black/20 px-2 py-1 text-[10px] font-bold md:text-xs ${textColor}`}
          >
            {t('common.closest')}
          </span>
        )}
      </div>

      <div className="w-full flex-1">
        {className && (
          <div className="flex items-center gap-2">
            <h3 className="text-primaryText text-xl font-bold">{className}</h3>
            <button
              type="button"
              onClick={() => void copy(className, 'class')}
              className="hover:text-accent grid min-h-6 min-w-6 place-items-center transition-colors"
              aria-label={t('common.copy', { type: className })}
            >
              {copied === 'class' ? (
                <Check aria-hidden="true" size={16} className="text-accent" />
              ) : (
                <Clipboard aria-hidden="true" size={16} />
              )}
            </button>
          </div>
        )}

        <div className="mt-2 flex flex-col items-start gap-1 md:mt-3 md:flex-row md:gap-3">
          {formats.map(({ target, text }) => (
            <button
              key={target}
              type="button"
              onClick={() => void copy(text, target)}
              className="text-muted hover:text-primary flex min-h-6 min-w-6 items-center justify-center gap-1.5 rounded p-1 text-xs transition-colors md:text-sm"
              aria-label={t('common.copy', { type: text })}
            >
              <span className="min-w-max font-mono">{text}</span>
              {copied === target ? (
                <Check
                  aria-hidden="true"
                  size={14}
                  className="text-accent motion-safe:animate-pop"
                />
              ) : (
                <Clipboard aria-hidden="true" size={14} />
              )}
            </button>
          ))}
        </div>
      </div>

      {distance !== undefined && (
        <div className="hidden text-right md:block">
          <div className="text-muted mb-1 text-xs tracking-wider uppercase">
            {t('common.deviation')}
          </div>
          <div
            className={`font-mono text-lg font-bold ${distance < 10 ? 'text-accent-green' : 'text-accent'}`}
          >
            {distance.toFixed(2)}
          </div>
        </div>
      )}
    </div>
  );
});

ColorCard.displayName = 'ColorCard';

export default ColorCard;
