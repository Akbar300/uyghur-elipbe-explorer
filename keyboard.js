// On-screen Uyghur keyboard for the Converter (UyghurCommunity/uyghur-keyboard, MIT).
// Phones get a phone-sized version of the standard Uyghur layout (same key positions as a
// computer keyboard, with the shifted letters on a fourth row); wider screens get the full one.
import { createKeyboard } from './vendor/uyghur-keyboard.js';

const phone = {
    id: 'phone', labels: { en: 'Uyghur', ug: 'ئۇيغۇرچە' }, lang: 'ug-Arab', direction: 'rtl', keyDirection: 'ltr',
    rows: [
        ['چ', 'ۋ', 'ې', 'ر', 'ت', 'ي', 'ۇ', 'ڭ', 'و', 'پ'],
        ['ھ', 'س', 'د', 'ا', 'ە', 'ى', 'ق', 'ك', 'ل', 'ئ'],
        ['ز', 'ش', 'غ', 'ۈ', 'ب', 'ن', 'م', 'ۆ'],
        ['ژ', 'ف', 'گ', 'خ', 'ج', '،', '.', '؟'],
    ],
};

const input = document.getElementById('uey-input');
const panel = document.getElementById('kbd-panel');
const button = document.getElementById('kbd-toggle');

createKeyboard(input, {
    container: document.getElementById('kbd-keys'),
    layouts: [phone],
    layout: matchMedia('(max-width: 700px)').matches ? 'phone' : 'uey-desktop',
    locale: 'en', compact: true, autoHamza: true, direction: 'rtl',
});

button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-pressed', String(!panel.hidden));
    // phones: don't open the system keyboard on top of this one
    input.inputMode = panel.hidden ? 'text' : 'none';
    if (!panel.hidden) { input.blur(); input.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
});
