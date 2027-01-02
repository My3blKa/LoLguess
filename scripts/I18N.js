class I18N {
  selectors = {
    i18n: "[data-i18n]",
    i18nPlaceholder: "[data-i18n-placeholder]",
  };

  constructor(basepath = "./") {
    this.basepath = basepath;
    this.currentLang = localStorage.getItem("language");
    if (
      this.currentLang === null ||
      (this.currentLang !== "ru" && this.currentLang !== "en")
    ) {
      this.currentLang = "ru";
    }
    this.RUpath = `${this.basepath}data/i18n/ru.json`;
    this.ENpath = `${this.basepath}data/i18n/en.json`;

    this.dictionares = {};

    this.listeners = [];
  }

  t = (key) => {
    return this.getTextAttribute(this.dictionares[this.currentLang], key)
  }

  getTextAttribute = (dict, key) => {
    const parts = key.split(".");

    let current = dict;
    for (const part of parts) {
      if (typeof current?.[part] === "string") {
        return current?.[part];
      } else {
        current = current?.[part];
      }
    }
    return key;
  };

  translatePage() {
    const dataElementsArray = document.querySelectorAll(this.selectors.i18n);

    if (this.dictionares[this.currentLang]) {
      this.renderLanguage(
        this.dictionares[this.currentLang],
        dataElementsArray,
      );
    } else {
      console.error("Error: language value in localStorage is broken.");
    }
  }

  translatePagePlaceholder() {
    const dataElementsArrayPlaceholders = document.querySelectorAll(
      this.selectors.i18nPlaceholder,
    );
    if (this.dictionares[this.currentLang]) {
      this.renderLanguage(
        this.dictionares[this.currentLang],
        dataElementsArrayPlaceholders,
        true,
      );
    } else {
      console.error("Error: language value in localStorage is broken.");
    }
  }

  renderLanguage = (dictionary, elements, isPlaceholder = false) => {
    for (const el of elements) {
      if (isPlaceholder) {
        const dataValue = el.getAttribute("data-i18n-placeholder");
        el.placeholder = this.getTextAttribute(dictionary, dataValue);
      } else {
        const dataValue = el.getAttribute("data-i18n");
        el.textContent = this.getTextAttribute(dictionary, dataValue);
      }
    }
  };

  updateLanguage = (langCode) => {
    if (langCode in this.dictionares) {
      this.currentLang = langCode;
      localStorage.setItem("language", langCode);
      this.translatePage();
      this.translatePagePlaceholder();
      this.broadcast()
    } else {
      console.error("ERROR: Invalid language code");
    }
  };

  async loadJSON(path) {
    const result = await fetch(path).then((r) => r.json());
    return result;
  }

  async bindEvents() {
    this.dictionares["ru"] = await this.loadJSON(this.RUpath);
    this.dictionares["en"] = await this.loadJSON(this.ENpath);
    this.translatePage();
    this.translatePagePlaceholder();
  }

  subscribe(fn) {
    this.listeners.push(fn);
  }
  broadcast(news) {
    this.listeners.forEach((fn) => fn(news));
  }
}

export default I18N;
