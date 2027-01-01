import Loader from './Loader.js';
import Header from './Header.js';
import I18N from './I18N.js'


document.addEventListener("DOMContentLoaded", async () => {
    await new Loader().bindEvents(['header', 'footer', 'settingModal']);
    const translator = new I18N();
    await translator.bindEvents();
    new Header(translator);
})

