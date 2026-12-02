import { memo, useCallback, useState } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { getPageSEO } from '@/config/seoConfig';
import { searchPalette } from '@/utils/tailwindPalette';
import SearchInput from './tailwindToHex/SearchInput';
import ExactMatchView from './tailwindToHex/ExactMatchView';
import SuggestionsView from './tailwindToHex/SuggestionsView';
import NoResultsView from './tailwindToHex/NoResultsView';
import PaletteView from './tailwindToHex/PaletteView';

const TailwindToHex = memo(() => {
  useSEO(getPageSEO('classToCode'));

  const [input, setInput] = useState('');
  const result = searchPalette(input);
  const clearInput = useCallback(() => setInput(''), []);

  return (
    <div className="space-y-8">
      <SearchInput value={input} onChange={setInput} onClear={clearInput} />
      <div className="space-y-4">
        {result.kind === 'palette' && (
          <PaletteView colorGroups={result.groups} onSelectColor={setInput} />
        )}
        {result.kind === 'exact' && <ExactMatchView match={result.color} />}
        {result.kind === 'suggestions' && (
          <SuggestionsView suggestions={result.colors} onSelect={setInput} />
        )}
        {result.kind === 'no-results' && <NoResultsView query={result.query} />}
      </div>
    </div>
  );
});

TailwindToHex.displayName = 'TailwindToHex';

export default TailwindToHex;
