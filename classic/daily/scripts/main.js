import Loader from "../../../scripts/Loader.js";
import Header from "../../../scripts/Header.js";
import Timer from "./Timer.js";
import I18N from "../../../scripts/I18N.js";
import ClassicDailyGuess from "./ClassicDailyGuess.js";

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
    await new ClassicDailyGuess(translator).bindEvents();
    new Header(translator);
    new Timer();
});
