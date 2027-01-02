class GuessBase {
    constructor(translator, storageKeys) {
        this.selectors = {
            guessInput: "[data-js-guess-input]",
            guessDropdown: "[data-js-guess-droplist]",
            guessDropdownItem: "[data-js-guess-dropitem]",
            finishRoot: "[data-js-finish-root]",
            finishChampItem: "[data-js-finish-champ]",
            finishChampNameItem: "[data-js-finish-champ-name]",
            finishAttemptsItem: "[data-js-finish-attempts]",
        };
        this.stateClasses = {
            isFocused: "is-focused",
            isHided: "is-hidden",
        };

        this.guessInputElement = document.querySelector(
            this.selectors.guessInput,
        );
        this.guessDropdownElement = document.querySelector(
            this.selectors.guessDropdown,
        );
        this.finishRootElement = document.querySelector(
            this.selectors.finishRoot,
        );
        this.finishChampElement = document.querySelector(
            this.selectors.finishChampItem,
        );
        this.finishChampNameElement = document.querySelector(
            this.selectors.finishChampNameItem,
        );
        this.finishAttemptsElement = document.querySelector(
            this.selectors.finishAttemptsItem,
        );

        this.storageKeys = storageKeys;

        // Основные переменные для всей страницы (индекс для перемещение фокусированного героя стрелками и подгрузка сохраненных ответов за сегодня чемпионов)
        this.savedAnswers =
            JSON.parse(localStorage.getItem(this.storageKeys.answers)) || [];
        this.Index = -1;
    }
    getRandomNumber = (min, max) => {
        return Math.floor(Math.random() * (max - min) + min);
    };
    // Функция для отслеживания начала ввода чемпиона в input, показывает и сортирует дропдаун
    inputLetter = () => {
        this.value = this.guessInputElement.value;

        this.championsNamesArrayFiltered = this.championsNamesArray.filter(
            (champ) =>
                champ.searchName
                    .toLowerCase()
                    .startsWith(this.value.toLowerCase()),
        );

        this.guessDropdownElement.innerHTML = this.championsNamesArrayFiltered
            .map(
                (
                    champ,
                ) => `<li class="guess__dropdown-item" role="option" aria-selected="false" data-champion-id=${champ.id} data-js-guess-dropitem>
                            <img src="https://ddragon.leagueoflegends.com/cdn/${this.latestVersion}/img/champion/${champ.id}.png"
                                alt="champion icon" class="guess__dropdown-item-img" width="64" height="64">
                            ${champ.name}
                        </li>`,
            )
            .join("");
        if (this.championsNamesArrayFiltered.length === 0) {
            this.guessDropdownElement.innerHTML = `<li class="guess__dropdown-item-not-found">
                            Чемпионы не найдены
                        </li>`;
        } else if (this.value === "") {
            this.guessDropdownElement.innerHTML = "";
        } else {
            this.guessDropdownListElement = document.querySelectorAll(
                this.selectors.guessDropdownItem,
            );
            this.guessDropdownListElement[0].classList.add(
                this.stateClasses.isFocused,
            );
        }

        this.guessDropdownElement.classList.remove(this.stateClasses.isHided);

        this.Index = 0;
    };
    // Проверка на нажатие вне дропдауна для дальнейшего закрытия
    clickOutOfGuess = (evt) => {
        if (evt.target != this.guessInputElement) {
            this.guessDropdownElement.classList.add(this.stateClasses.isHided);
        } else {
            this.guessDropdownElement.classList.remove(
                this.stateClasses.isHided,
            );
            this.Index = 0;
        }
    };
    // Функция выбора чемпиона из дропдауна при помощи стрелочек на клавиатуре
    navigationDirection = (direction) => {
        for (let i = 0; i < this.guessDropdownListElement.length; i++) {
            this.guessDropdownListElement[i].classList.remove(
                this.stateClasses.isFocused,
            );
        }
        this.Index += direction;
        if (this.Index === -1) {
            this.Index = this.guessDropdownListElement.length - 1;
        }
        if (this.Index === this.guessDropdownListElement.length) {
            this.Index = 0;
        }
        this.guessDropdownListElement[this.Index].classList.add(
            this.stateClasses.isFocused,
        );
        this.guessDropdownListElement[this.Index].scrollIntoView({
            block: "nearest",
            behavior: "smooth",
        });
    };
    // Обертка повторяющихся строк кода для selectChampKeydown и selectChampClick
    selectChamp = (champID) => {
        if (JSON.parse(localStorage.getItem(this.storageKeys.guessed))) return;
        const { results, isWin } = this.compareFields(champID);
        this.renderRow(champID, results);
        this.saveLocalStorage(champID);
        this.surrenderShow();
        this.renderWinWindow(isWin);
        this.revealHeader();
        this.championsNamesArray = this.championsNamesArray.filter((champ) => {
            return champ.id != champID;
        });
        this.guessInputElement.value = "";
        this.inputLetter();
        this.hints.updateHintsState();
    };
    // Выбор чемпиона при нажатии клавиши (в данном случае Enter)
    selectChampKeydown = () => {
        this.guessDropdownListElement = document.querySelectorAll(
            this.selectors.guessDropdownItem,
        );
        for (let i = 0; i < this.guessDropdownListElement.length; i++) {
            if (
                this.guessDropdownListElement[i].classList.contains(
                    this.stateClasses.isFocused,
                )
            ) {
                this.selectChamp(
                    this.guessDropdownListElement[i].dataset.championId,
                );
                this.guessDropdownElement.classList.add(
                    this.stateClasses.isHided,
                );
            }
        }
    };
    // Выбор чемпиона при клике на итем чемпиона из дропдауна
    selectChampClick = (champ) => {
        this.guessDropdownListElement = document.querySelectorAll(
            this.selectors.guessDropdownItem,
        );
        this.selectChamp(champ.dataset.championId);
    };
    // Сохраняем ответ игрока в LocalStorage
    saveLocalStorage = (champId) => {
        this.savedAnswers.push(champId);
        localStorage.setItem(
            this.storageKeys.answers,
            JSON.stringify(this.savedAnswers),
        );
    };
    // Получаем сохраненные в LocalStorage ответы игрока
    getSavedChampsId = () => {
        return JSON.parse(localStorage.getItem(this.storageKeys.answers));
    };
    // Рендерим сохраненных ранее в LocalStorage чемпионов (если они есть)
    renderSavedChamps = (ids) => {
        ids.forEach((id) => {
            const { results } = this.compareFields(id);
            this.renderRow(id, results, true);
            this.revealHeader();
        });
        this.renderWinWindow(
            JSON.parse(localStorage.getItem(this.storageKeys.guessed)),
            true,
        );
    };
    // Рендерим окно победы (если выиграли прямо сейчас, то оно выйдет через 0.7 * 7, если режим уже выигран, то окно выйдет за миллисекунду)
    renderWinWindow = (isWin, isFast = false) => {
        if (isWin) {
            this.surrenderHide();
            localStorage.setItem(this.storageKeys.guessed, true);
            this.finishChampNameElement.innerHTML =
                this.targetChampion.championName;
            this.finishChampElement.insertAdjacentHTML(
                "afterbegin",
                `<img src="https://ddragon.leagueoflegends.com/cdn/${this.latestVersion}/img/champion/${this.targetChampion.championId}.png"
                            alt="Guessed champion" class="finish__champ-img"></img>`,
            );
            if (isFast) {
                setTimeout(() => {
                    this.showFinishScreen();
                }, 10);
            } else {
                setTimeout(() => {
                    this.showFinishScreen();
                }, 7 * 700);
            }
        }
    };
    // Содержит в себе именно данные, которые зависят от конретного чемпиона. Данная функция нужна для сокращения количества кода в функции renderWinWindow
    showFinishScreen = () => {
        this.finishAttemptsElement.innerHTML =
            "Количество попыток: " + this.savedAnswers.length;
        this.guessInputElement.classList.add(this.stateClasses.isHided);
        this.guessDropdownElement.classList.add(this.stateClasses.isHided);
        this.storage.checkModesBtns();
        this.finishRootElement.classList.remove(this.stateClasses.isHided);
        this.hints.showAllHints();
        this.finishRootElement.scrollIntoView({ behavior: "smooth" });
    };
    revealHeader = () => {};
    setupHints = () => {};
    surrenderShow = () => {};
    surrenderHide = () => {};
    // Запуск необходимых функций с самого старта загрузки страницы
    async bindEvents() {
        await this.getChampionsData();
        this.guessInputElement.addEventListener("input", () =>
            this.inputLetter(),
        );
        document.addEventListener("click", (e) => this.clickOutOfGuess(e));
        this.guessInputElement.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") this.navigationDirection(1);
            if (e.key === "ArrowUp") this.navigationDirection(-1);
            if (e.key === "Enter") this.selectChampKeydown();
        });
        this.guessDropdownElement.addEventListener("click", (e) => {
            if (e.target.closest(this.selectors.guessDropdownItem)) {
                this.selectChampClick(
                    e.target.closest(this.selectors.guessDropdownItem),
                );
            }
        });
        let savedChampsId = this.getSavedChampsId();
        if (savedChampsId) {
            this.renderSavedChamps(savedChampsId);
        }
        this.setupHints();
        console.log(`Последняя версия DDragon - ${this.latestVersion}`);
    }
}

export default GuessBase;
