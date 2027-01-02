import Loader from '../../../scripts/Loader.js';
import Header from '../../../scripts/Header.js';
import Guess from './Guess.js';
import Timer from './Timer.js';
import I18N from '../../../scripts/I18N.js'

document.addEventListener("DOMContentLoaded", async () => {
    await new Loader("../../").bindEvents(['header', 'footer', 'settingModal', 'guess', 'modes', 'answersClassic', 'hintsClassic']);
    let translator = new I18N("../../");
    await translator.bindEvents();
    await new Guess(translator).bindEvents();
    new Header(translator);
    new Timer();
})

