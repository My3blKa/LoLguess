import Loader from "../../../scripts/Loader.js";
import Header from "../../../scripts/Header.js";
import I18N from "../../../scripts/I18N.js";
import ClassicEndlessGuess from "./ClassicEndlessGuess.js";

document.addEventListener("DOMContentLoaded", async () => {
    await new Loader("../../").bindEvents([
        "header",
        "footer",
        "settingModal",
        "guess",
        "modes",
        "answersClassic",
        "hintsClassic",
    ]);
    let translator = new I18N("../../");
    await translator.bindEvents();
    await new ClassicEndlessGuess(translator).bindEvents();
    new Header(translator);
});
