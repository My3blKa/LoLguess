import GuessBase from "../GuessBase.js";
import Hints from "./ClassicHints.js";

class ClassicGuess extends GuessBase {
    constructor(translator, storageKeys) {
        super(translator, storageKeys);

        this.selectors = {
            ...this.selectors,
            answersTbodyItem: "[data-js-answers-tbody]",
            answersTheadItem: "[data-js-answers-thead]",
        };

        this.answersTbodyElement = document.querySelector(
            this.selectors.answersTbodyItem,
        );
        this.answersTheadElement = document.querySelector(
            this.selectors.answersTheadItem,
        );

        this.storageKeys = storageKeys;
        this.translator.subscribe(() => {
            this.rerenderPage();
        });
        this.hints = new Hints(translator, this.storageKeys);

        this.championFieldsCheck = [
            { key: "gender", type: "str", result: "", value: "" },
            { key: "positions", type: "array", result: "", value: "" },
            { key: "species", type: "array", result: "", value: "" },
            { key: "resource", type: "str", result: "", value: "" },
            { key: "range_type", type: "array", result: "", value: "" },
            { key: "regions", type: "array", result: "", value: "" },
            { key: "release_date", type: "year", result: "", value: "" },
        ];
    }

    async getChampionsData() {
        this.versions = await fetch(
            "https://ddragon.leagueoflegends.com/api/versions.json",
        );
        this.versionData = await this.versions.json();
        this.latestVersion = this.versionData[0];

        this.champions = await fetch(
            `../../data/champions_${this.translator.currentLang}.json`,
        );
        this.championsData = await this.champions.json();
        this.championsNamesArray = this.championsData
            .map((champ) => ({
                name: champ.championName,
                searchName: champ.championName,
                id: champ.championId,
            }))
            .sort((a, b) =>
                a.name.localeCompare(b.name, this.translator.currentLang),
            );
        this.championsNamesArray.map((champ) => {
            if (champ.searchName.includes(`'`))
                champ.searchName = champ.searchName.replace(`'`, "");
        });
        this.championsNamesArray = this.championsNamesArray.filter((champ) => {
            const isSaved = this.savedAnswers.includes(champ.id);

            return !isSaved;
        });

        this.targetChampion = this.getTargetChampion(this.championsData);
        this.championSelected = 0;

        this.targetChampionData = await fetch(
            `https://ddragon.leagueoflegends.com/cdn/${this.latestVersion}/data/ru_RU/champion/${this.targetChampion.championId}.json`,
        ).then((r) => r.json());
        this.targetChampionSpellData = this.targetChampionData.data[
            this.targetChampion.championId
        ].spells.map((spell) => ({ id: spell.id, name: spell.name }));
        this.targetChampionSplashData = this.targetChampionData.data[
            this.targetChampion.championId
        ].skins
            .map((skin) => ({ id: skin.num, name: skin.name }))
            .filter((skin) => !skin.name.includes(" – "));

        this.targetChampionsQuoteData = await fetch(
            "../../data/quotes.json",
        ).then((r) => r.json());
        this.targetChampionQuoteData = this.targetChampionsQuoteData[
            this.targetChampion.championId
        ].quotes.map((quote) => ({
            text: quote["text_" + this.translator.currentLang],
        }));

        this.hints.setLocalStorageHints(
            this.storageKeys.quoteID,
            this.getRandomNumber(0, this.targetChampionQuoteData.length),
        );
        this.hints.setLocalStorageHints(
            this.storageKeys.spellID,
            this.getRandomNumber(0, this.targetChampionSpellData.length),
        );
        this.hints.setLocalStorageHints(
            this.storageKeys.splashID,
            this.getRandomNumber(0, this.targetChampionSplashData.length),
        );
        this.classicQuoteID = JSON.parse(
            localStorage.getItem(this.storageKeys.quoteID),
        );
        this.classicSpellID = JSON.parse(
            localStorage.getItem(this.storageKeys.spellID),
        );
        this.classicSplashID = JSON.parse(
            localStorage.getItem(this.storageKeys.splashID),
        );
    }

    compareFields = (champId) => {
        this.championSelected = this.championsData.find(
            (c) => c.championId === champId,
        );
        const results = this.championFieldsCheck.map((field) => {
            const selectedValue = this.championSelected[field.key];
            const targetValue = this.targetChampion[field.key];

            if (field.type === "str") {
                return selectedValue === targetValue
                    ? { result: "correct", value: selectedValue }
                    : { result: "wrong", value: selectedValue };
            }
            if (field.type === "array") {
                const hasAll =
                    selectedValue.every((value) =>
                        targetValue.includes(value),
                    ) && selectedValue.length === targetValue.length;
                const hasSome = selectedValue.some((value) =>
                    targetValue.includes(value),
                );

                if (hasAll) return { result: "correct", value: selectedValue };
                else if (hasSome)
                    return { result: "partial", value: selectedValue };
                else return { result: "wrong", value: selectedValue };
            }
            if (field.type === "year") {
                const selectedYear = new Date(selectedValue).getFullYear();
                const targetYear = new Date(targetValue).getFullYear();

                if (selectedYear < targetYear)
                    return { result: "wrong", value: selectedYear + "↑" };
                else if (selectedYear > targetYear)
                    return { result: "wrong", value: selectedYear + "↓" };
                else return { result: "correct", value: selectedYear };
            }
        });
        const isWin = results.every((r) => r.result === "correct");
        return { results, isWin };
    };

    renderRow = (champID, results, isSaved = false) => {
        let tr = document.createElement("tr");
        const iconTd = `<td class="answers__tbody-td">
                                <img src="https://ddragon.leagueoflegends.com/cdn/${this.latestVersion}/img/champion/${champID}.png" alt=""
                                    class="answers__tbody-td-img" width="64" height="64">
                            </td>`;
        tr.classList.add("answers__tbody-tr");
        tr.innerHTML = iconTd;
        this.answersTbodyElement.insertAdjacentElement("afterbegin", tr);
        results.forEach((td, index) => {
            const cell = `<td class="answers__tbody-td answers__tbody-td-${td.result}${isSaved ? " no-animation" : ""}">${td.value}</td>`;
            if (isSaved) tr.insertAdjacentHTML("beforeend", cell);
            else
                setTimeout(
                    () => tr.insertAdjacentHTML("beforeend", cell),
                    index * 700,
                );
        });
    };

    async rerenderPage() {
        await this.getChampionsData();
        this.answersTbodyElement.innerHTML = "";
        this.savedChamps = JSON.parse(
            localStorage.getItem(this.storageKeys.answers),
        );
        this.renderSavedChamps(this.savedChamps);
        this.setupHints();
    }

    revealHeader = () => {
        this.answersTheadElement.classList.remove(this.stateClasses.isHided);
    };

    setupHints = () => {
        this.hints.setHints(
            this.targetChampionQuoteData[this.classicQuoteID].text,
            this.targetChampionSpellData[this.classicSpellID].id,
            this.targetChampion.championId +
                "_" +
                this.targetChampionSplashData[this.classicSplashID].id,
            this.latestVersion,
        );
    };
}

export default ClassicGuess;
