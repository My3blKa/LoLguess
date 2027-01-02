import ClassicGuess from "../../../scripts/classic/ClassicGuess.js";
import LocalStorage from "./LocalStorage.js";

class ClassicDailyGuess extends ClassicGuess {
    constructor(translator, storageKeys) {
        super(translator, {
            answers: "classicDailyGuessedChamps",
            guessed: "ifClassicDailyGuessed",
            quoteID: "classicDailyQuoteID",
            spellID: "classicDailySpellID",
            splashID: "classicDailySplashID",
        });

        this.storage = new LocalStorage();
        this.savedAnswers =
            JSON.parse(localStorage.getItem(this.storageKeys.answers)) || [];
    }

    // Устанавливаем ID сегодняшнего героя. В кратце - берем единый часовой пояс, берем миллисекунды с 1970 года, высчитываем кол-во дней прошедших с 1970 года,
    // получаем остаток деления этого значения на кол-во героев в массиве и возвращаем остаток
    getTargetChampion = (champArray) => {
        const now = new Date();

        const year = now.getUTCFullYear();
        const month = now.getUTCMonth();
        const day = now.getUTCDate();

        const startOfTodayUTC = Date.UTC(year, month, day);

        const millisecondsPerDay = 1000 * 60 * 60 * 24;
        const daysSinceEpoch = Math.floor(startOfTodayUTC / millisecondsPerDay);

        const winnerIndex = daysSinceEpoch % champArray.length;

        return champArray[winnerIndex];
    };
}
export default ClassicDailyGuess;
