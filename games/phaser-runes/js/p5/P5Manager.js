class P5Manager {
    constructor() {
        this.p5Instance = null;
        this.isActive = false;
        this.gameScene = null;
    }

    openCamera(gameScene) {
        if (this.p5Instance) {
            console.log("p5 уже запущен");
            return;
        }

        this.gameScene = gameScene;
        console.log("Открываю режим ввода символов...");
        
        const container = document.getElementById('p5-container');
        container.classList.add('active');
        
        this.isActive = true;
        this.p5Instance = new p5(P5CameraSketch);

        this.recognitionCheckInterval = setInterval(() => {
            if (window.lastRecognizedSymbol) {
                const symbol = window.lastRecognizedSymbol;
                const confidence = window.lastSymbolConfidence;

                this.handleSymbolRecognized(symbol, confidence);

                window.lastRecognizedSymbol = null;
                window.lastSymbolConfidence = null;
            }
        }, 100);
    }

    closeCamera() {
        if (!this.p5Instance) {
            console.log("p5 не запущен");
            return;
        }

        console.log("Закрываю режим ввода...");
        
        if (this.recognitionCheckInterval) {
            clearInterval(this.recognitionCheckInterval);
        }

        this.p5Instance.remove();
        this.p5Instance = null;
        this.isActive = false;
        
        const container = document.getElementById('p5-container');
        container.classList.remove('active');
    }

    handleSymbolRecognized(symbol, confidence) {
        if (!symbol) {
            this.gameScene.notificationSystem.show('Символ не распознан!');
            console.log("Символ не распознан");
            return;
        }

        console.log("Распознан символ: " + symbol);

        if (symbol === 'fire') {
            console.log("Руна ОГНЯ активирована!");
            // ИЗМЕНЕНО: Добавлен дилей в 2.5 секунды как у других заклинаний
            setTimeout(() => {
                this.gameScene.burnVines();
                this.closeCamera();
            }, 2500);
        } else {
            this.gameScene.notificationSystem.show('Это не то что нужно!');
            console.log("Неправильный символ");
        }
    }
}

const p5Manager = new P5Manager();
