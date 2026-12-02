/**
 * HexToTailwind - Hex 色碼轉換為最接近的 Tailwind 顏色
 *
 * 功能：
 * - 管理三種色彩格式（Hex、RGB、OKLCH）的同步轉換
 * - 實時計算並顯示最接近的 Tailwind 顏色匹配
 * - 提供視覺流程：輸入 → 檢測 → 匹配結果
 */
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useColorInput } from '@/hooks/useColorInput';
import { useSEO } from '@/hooks/useSEO';
import { getPageSEO } from '@/config/seoConfig';
import DetectedColorSection from './hexToTailwind/DetectedColorSection';
import ColorMatchList from './hexToTailwind/ColorMatchList';
import ArrowDownIcon from './hexToTailwind/ArrowDownIcon';
import ColorInput from './ColorInput';

// ============================================================================
// HexToTailwind Component - Hex 轉 Tailwind 顏色轉換頁面
// ============================================================================

const HexToTailwind = memo(() => {
  const { t } = useTranslation();

  // Initialize SEO for this page
  useSEO(getPageSEO('codeToClass'));

  const { fields, color, matches, setInput } = useColorInput();

  return (
    <div className="space-y-8">
      {/* ====================================================================
          輸入區塊 - 三種格式的顏色輸入欄（Hex、RGB、OKLCH）
          ==================================================================== */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <ColorInput
          label={t('hexToTailwind.label.hex')}
          value={fields.hex}
          onChange={(value) => setInput('hex', value)}
          placeholder={t('hexToTailwind.placeholder.hex')}
          accentColor="hex"
        />

        <ColorInput
          label={t('hexToTailwind.label.rgb')}
          value={fields.rgb}
          onChange={(value) => setInput('rgb', value)}
          placeholder={t('hexToTailwind.placeholder.rgb')}
          accentColor="rgb"
        />

        <ColorInput
          label={t('hexToTailwind.label.oklch')}
          value={fields.oklch}
          onChange={(value) => setInput('oklch', value)}
          placeholder={t('hexToTailwind.placeholder.oklch')}
          accentColor="oklch"
        />
      </div>

      {color && (
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6 duration-500">
          <DetectedColorSection color={color} />
          <ArrowDownIcon />
          {matches.length > 0 && <ColorMatchList matches={matches} />}
        </div>
      )}
    </div>
  );
});

HexToTailwind.displayName = 'HexToTailwind';

export default HexToTailwind;
