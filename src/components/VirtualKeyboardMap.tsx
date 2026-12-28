import React, { useState } from 'react';
import { HindiKeyboardLayout } from '../types';
import { Keyboard, HelpCircle, X } from 'lucide-react';
import { REMINGTON_GAIL_KEYMAP, REMINGTON_CBI_KEYMAP, INSCRIPT_KEYMAP, KRUTIDEV_KEYMAP } from '../engine/hindiKeyboards';

interface Props {
  layout: 'standard' | HindiKeyboardLayout;
  onClose?: () => void;
}

const PHYSICAL_ROWS: string[][] = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Ctrl', 'Alt', 'Spacebar', 'Alt', 'Ctrl']
];

const ENGLISH_SHIFT_SYMBOLS: Record<string, string> = {
  '`': '~', '1': '!', '2': '@', '3': '#', '4': '$', '5': '%',
  '6': '^', '7': '&', '8': '*', '9': '(', '0': ')', '-': '_', '=': '+',
  '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?'
};

export const VirtualKeyboardMap: React.FC<Props> = ({ layout, onClose }) => {
  const [showShift, setShowShift] = useState(false);

  const keyMap =
    layout === 'remington_gail'
      ? REMINGTON_GAIL_KEYMAP
      : layout === 'remington_cbi'
      ? REMINGTON_CBI_KEYMAP
      : layout === 'inscript'
      ? INSCRIPT_KEYMAP
      : layout === 'krutidev'
      ? KRUTIDEV_KEYMAP
      : null;

  const rows = PHYSICAL_ROWS.map((row) =>
    row.map((physicalKey) => {
      if (['Tab', 'Caps', 'Enter', 'Shift', 'Ctrl', 'Alt', 'Spacebar'].includes(physicalKey)) {
        return { label: physicalKey, legend: '' };
      }
      if (!keyMap) {
        const label = showShift
          ? ENGLISH_SHIFT_SYMBOLS[physicalKey] || physicalKey.toUpperCase()
          : physicalKey;
        return { label, legend: '' };
      }
      const entry = keyMap[physicalKey];
      const label = entry ? (showShift ? entry.shift : entry.normal) : physicalKey;
      return { label, legend: physicalKey.toUpperCase() };
    })
  );

  const layoutLabel =
    layout === 'remington_gail'
      ? 'Remington GAIL (Mangal Unicode — Visual ि)'
      : layout === 'remington_cbi'
      ? 'Remington CBI (Mangal Unicode — Logical ि)'
      : layout === 'inscript'
      ? 'InScript (BIS IS 13194 Devanagari Standard)'
      : layout === 'krutidev'
      ? 'Kruti Dev 010 (Unicode output — Visual ि)'
      : 'Standard English QWERTY';

  return (
    <div id="virtual-keyboard-map" className="w-full max-w-4xl mx-auto my-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg p-4 sm:p-5 overflow-hidden">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
        <div className="flex items-center space-x-2">
          <Keyboard className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
            Layout: <span className="text-blue-600 dark:text-blue-400">{layoutLabel}</span>
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            id="toggle-shift-key"
            type="button"
            onClick={() => setShowShift(!showShift)}
            className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
              showShift
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {showShift ? 'Shift (Upper)' : 'Normal (Lower)'}
          </button>
          {onClose && (
            <button
              id="close-keyboard-map"
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto pb-2 scrollbar-thin">
        <div className="space-y-1.5 min-w-[540px]">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center space-x-1 sm:space-x-1.5">
              {row.map((keyObj, kIdx) => {
                const isSpecial = ['Tab', 'Caps', 'Enter', 'Shift', 'Ctrl', 'Alt'].includes(keyObj.label);
                const isSpace = keyObj.label === 'Spacebar';
                return (
                  <div
                    key={kIdx}
                    className={`relative flex flex-col items-center justify-center rounded border text-xs sm:text-sm font-medium transition-colors select-none ${
                      isSpace
                        ? 'w-48 sm:w-64 h-10 sm:h-11 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        : isSpecial
                        ? 'px-2 sm:px-3 h-10 sm:h-11 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        : 'w-9 sm:w-12 h-10 sm:h-11 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-hindi shadow-xs'
                    }`}
                  >
                    {keyObj.legend && (
                      <span className="absolute top-0.5 left-1 text-[9px] font-sans font-semibold text-slate-400 dark:text-slate-500 leading-none">
                        {keyObj.legend}
                      </span>
                    )}
                    <span className={keyObj.legend ? 'mt-2 leading-none' : ''}>{keyObj.label}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
        <div className="flex items-center space-x-1">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {layout === 'remington_gail'
              ? 'Visual order: press f (ि) before consonant (e.g. f + d = कि), or use native OS Hindi IME.'
              : layout === 'remington_cbi'
              ? 'Logical order: press consonant before f (ि) (e.g. d + f = कि), or use native OS Hindi IME.'
              : layout === 'krutidev'
              ? 'Kruti Dev order: press f (ि) before consonant (f + d = कि), half letter + k for full letter ([ + k = ख, [ + k + k = खा), Shift+z for reph after the letter.'
              : 'Use built-in virtual converter or native OS Hindi IME (InScript / Remington) for input.'}
          </span>
        </div>
        <div className="text-slate-400 dark:text-slate-500">Mangal Unicode Standard | Verified Layouts Only</div>
      </div>
    </div>
  );
};
