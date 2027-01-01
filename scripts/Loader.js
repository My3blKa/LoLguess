class Loader {
    stateClasses = {
        headerPlaceholder: '.header-placeholder',
        footerPlaceholder: '.footer-placeholder',
        settingModalPlaceholder: '.setting-modal',
        guessPlaceholder: '.guess-placeholder',
        modesPlaceholder: '.modes-placeholder',
        answersClassicPlaceholder: '.answers-placeholder',
        hintsClassicPlaceholder: '.hints-placeholder'
    }

    constructor(basepath = './') {
        this.basepath = basepath;
        this.headerPath = `${this.basepath}components/header.html`
        this.footerPath = `${this.basepath}components/footer.html`
        this.settingModalPath = `${this.basepath}components/setting-modal.html`
        this.guessPath = `${this.basepath}components/guess.html`
        this.modesPath = `${this.basepath}components/modes.html`
        this.answersClassicPath = `${this.basepath}components/classic/answers.html`
        this.hintsClassicPath = `${this.basepath}components/classic/hints.html`
    }

    async loadComponent(selector, path) {
        const response = await fetch(path);
        const html = await response.text();
        if (!response.ok) throw new Error(`Loader: ${path} => ${response.status}`)
        const selectors = document.querySelectorAll(selector)
        for (let s of selectors) {
            s.insertAdjacentHTML('afterend', html);
            s.remove();
        }
    }

    async bindEvents(args) {
        for (const arg of args) {
            await this.loadComponent(this.stateClasses[arg + 'Placeholder'], this[arg + 'Path'])
        }
    }
}

export default Loader;