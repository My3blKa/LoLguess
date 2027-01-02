import ClassicGuess from "../../../scripts/classic/ClassicGuess.js";
import LocalStorage from "./LocalStorage.js";

class ClassicEndlessGuess extends ClassicGuess {
    constructor(translator, storageKeys) {
        super(translator, {
            answers: "classicEndlessGuessedChamps",
            guessed: "ifClassicEndlessGuessed",
            quoteID: "classicEndlessQuoteID",
            spellID: "classicEndlessSpellID",
            splashID: "classicEndlessSplashID",
        });

        this.storage = new LocalStorage();
        this.savedAnswers =
            JSON.parse(localStorage.getItem(this.storageKeys.answers)) || [];

        this.selectors = {
            ...this.selectors,
            guessSurrenderBtn: "[data-js-guess-surrender-btn]",
            finishNextTryBtn: "[data-js-finish-next-try-btn]",
        };

        this.guessSurrenderBtnElement = document.querySelector(
            this.selectors.guessSurrenderBtn,
        );
        this.finishNextTryBtnElement = document.querySelector(
            this.selectors.finishNextTryBtn,
        );
    }
    surrenderBtnClick = () => {
        this.storage.resetRound(Date.now());
        location.reload();
    };
    nextTryBtnClick = () => {
        this.storage.resetRound(Date.now());
        location.reload();
    };
    surrenderShow = () => {
        if (
            JSON.parse(localStorage.getItem("classicEndlessGuessedChamps"))
                .length >= 10
        ) {
            this.guessSurrenderBtnElement.classList.remove(
                this.stateClasses.isHided,
            );
        }
    };
    surrenderHide = () => {
        this.guessSurrenderBtnElement.classList.add(this.stateClasses.isHided);
    };
    // Устанавливаем ID героя для текущего раунда
    getTargetChampion = (champArray) => {
        if (!localStorage.getItem("classicEndlessChampion")) {
            const winnerIndex = this.getRandomNumber(0, champArray.length);

            localStorage.setItem(
                "classicEndlessChampion",
                champArray[winnerIndex].championId,
            );

            return champArray[winnerIndex];
        } else {
            return champArray.find(
                (c) =>
                    c.championId ===
                    localStorage.getItem("classicEndlessChampion"),
            );
        }
    };

    async bindEvents() {
        await super.bindEvents();
        this.guessSurrenderBtnElement.addEventListener("click", () =>
            this.surrenderBtnClick(),
        );
        this.finishNextTryBtnElement.addEventListener("click", () =>
            this.nextTryBtnClick(),
        );
    }
}
export default ClassicEndlessGuess;
