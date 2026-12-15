// On-screen Uyghur keyboard for the Converter (UyghurCommunity/uyghur-keyboard, MIT).
// Phones get the letters in alphabet order; wider screens get the standard computer layout.
import { createKeyboard } from './vendor/uyghur-keyboard.js';

const abc = {
    id: 'abc', labels: { en: 'Alphabet (ABC)', ug: 'ئېلىپبە' }, lang: 'ug-Arab', direction: 'rtl',
    rows: [
        ['ئ', 'ا', 'ە', 'ب', 'پ', 'ت', 'ج'],
        ['چ', 'خ', 'د', 'ر', 'ز', 'ژ', 'س'],
        ['ش', 'غ', 'ف', 'ق', 'ك', 'گ', 'ڭ'],
        ['ل', 'م', 'ن', 'ھ', 'و', 'ۇ', 'ۆ'],
        ['ۈ', 'ۋ', 'ې', 'ى', 'ي', '،', '.'],
    ],
};

const input = document.getElementById('uey-input');
const panel = document.getElementById('kbd-panel');
const button = document.getElementById('kbd-toggle');

createKeyboard(input, {
    container: document.getElementById('kbd-keys'),
    layouts: [abc],
    layout: matchMedia('(max-width: 700px)').matches ? 'abc' : 'uey-desktop',
    locale: 'en', compact: true, autoHamza: true, direction: 'rtl',
});

button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-pressed', String(!panel.hidden));
    // phones: don't open the system keyboard on top of this one
    input.inputMode = panel.hidden ? 'text' : 'none';
});
