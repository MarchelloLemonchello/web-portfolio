
// You can write more code here

/* START OF COMPILED CODE */

class Scene1 extends Phaser.Scene {

    constructor() {

        super("Scene1");
        this.restartButton = null;
        this.gameFinished = false;

        this.table = null;
        this.background = null;
        this.characters = [];

        this.correctCharacterId = 1;
        this.blurOverlay = null;
    }
	
	_create() {
	
		this.tray = this.add.image(960.0, 818.3486, "textures", "order");
		
	}
	
	/* START-USER-CODE */

create() {
    this.gameFinished = false;
    this.restartButton = null;

    const isMobile = this.cameras.main.width < 768; // порог, можно 600
    const bgKey = isMobile ? 'bgMobile' : 'bgDesktop';
    this.background = this.add.image(0, 0, bgKey).setOrigin(0, 0);
    // Растягиваем на весь экран
    this.background.setDisplaySize(this.cameras.main.width, this.cameras.main.height);
    this.background.setDepth(0);

    this.table = this.add.image(0, 0, 'table').setOrigin(0.5, 1); // привязка по центру X и низу Y
    this.table.setDepth(2);

    this.createCharacters();
    this.updateCharacters();

    // Выбираем случайного персонажа, которому принадлежит заказ
    this.correctCharacterId = Phaser.Math.Between(1, 3);

    console.log("Правильный персонаж:", this.correctCharacterId);


    this._create();
    this.tray.setDepth(3);

    this.updateTray();
    this.updateTable();

    this.tray.setInteractive({ useHandCursor: true });


    this.isDragging = false;

    this.dragOffsetX = 0;
    this.dragOffsetY = 0;

    this.tray.on('pointerdown', (pointer) => {
        if (this.gameFinished) {
            return;
        }
        this.dragOffsetX = this.tray.x - pointer.x;
        this.dragOffsetY = this.tray.y - pointer.y;
        this.isDragging = true;

        pointer.event.preventDefault();
    });


    this.input.on('pointermove', (pointer) => {

        if (!this.isDragging) return;

        this.tray.x = pointer.x + this.dragOffsetX;
        this.tray.y = pointer.y + this.dragOffsetY;

    });
    this.input.on('pointerup', (pointer) => {

        if (!this.isDragging)
            return;

        this.isDragging = false;

        const character = this.getCharacterUnderPointer(pointer);

        if (character) {

            console.log("Отдали персонажу", character.id);

            if (character.id === this.correctCharacterId) {

                character.state = "happy";
                character.sprite.setTexture(character.key + "_happy");

                // ✨ анимация успеха
                this.animateHappy(character);
                this.showSpeechBubble(character, "success");

                this.gameFinished = true;
                this.tray.disableInteractive();
                this.tray.setVisible(false);

                this.time.delayedCall(2000, () => {
                    this.showRestartButton();
                });

                console.log("Правильно!");
            }
            else {

                character.state = "angry";
                character.sprite.setTexture(character.key + "_angry");

                // ❌ анимация ошибки
                this.animateAngry(character);

                console.log("Неправильно!");
                this.showSpeechBubble(character, "error");
            }

        }
        else {

            console.log("Ни в кого не попали");

        }

        this.tweens.add({
            targets: this.tray,
            x: this.trayStartX,
            y: this.trayStartY,
            duration: 600,
            ease: 'Power2.easeOut'
        });

    });


    this.scale.on('resize', this.resize, this);
}
    createCharacters() {
        this.characters = [];
        const persons = [
            { id: 1, key: 'person1' },
            { id: 2, key: 'person2' },
            { id: 3, key: 'person3' }
        ];

        persons.forEach((p) => {

            const sprite = this.add.image(0, 0, p.key + '_default')
                .setDepth(1)
                .setInteractive();

            this.characters.push({
                id: p.id,
                sprite: sprite,
                state: 'default',
                key: p.key
            });
        });
    }
    updateCharacters() {
        const worldWidth = this.cameras.main.width;
        const worldHeight = this.cameras.main.height;

        const margin = this.calcMargin(worldWidth);
        const availableWidth = worldWidth - 2 * margin;

        const positionsX = [
            margin + availableWidth / 4,
            margin + 2 * availableWidth / 4,
            margin + 3 * availableWidth / 4
        ];

        const baseY = worldHeight * 0.65;

        const yOffset = this.calcCharactersYOffset();

        const scale = this.calcCharacterScale(worldWidth);

        this.characters.forEach((char, index) => {
            char.sprite.x = positionsX[index];
            char.sprite.y = baseY + yOffset;
            char.sprite.setScale(scale);
        });
    }
    updateTable() {
        if (!this.table || !this.tray) return;

        const worldWidth = this.cameras.main.width;
        const worldHeight = this.cameras.main.height;

        // Параметры подноса в исходной позиции
        const trayY = this.trayStartY;          // центр подноса
        const trayScale = this.tray.scaleX;     // масштаб (одинаковый по X и Y)
        const trayHeight = this.tray.height * trayScale; // реальная высота подноса

        // Верхняя граница стола: верх подноса - 2% высоты экрана
        const topY = trayY - trayHeight/2 + 0.02 * worldHeight;

        // Высота стола от нижнего края до topY
        const tableHeight = worldHeight - topY;

        // Устанавливаем размеры: ширина = worldWidth, высота = tableHeight
        this.table.setDisplaySize(worldWidth, tableHeight);

        // Позиция: центр по X, низ привязан к нижнему краю
        this.table.x = worldWidth / 2;
        this.table.y = worldHeight;
    }
    updateTray() {
        if (!this.tray) return;

        const worldWidth = this.cameras.main.width;
        const worldHeight = this.cameras.main.height;

        const targetX = worldWidth / 2;
        const targetY = worldHeight * 0.7;

        this.tray.setPosition(targetX, targetY);

        // �������
        const scale = this.calcTrayScale(worldWidth);
        this.tray.setScale(scale, scale);

        this.trayStartX = targetX;
        this.trayStartY = targetY;
    }

    resize(gameSize) {
        if (this.blurOverlay) {
            this.blurOverlay.setSize(
                this.cameras.main.width,
                this.cameras.main.height
            );
        }
        if (this.background) {
            this.background.setDisplaySize(this.cameras.main.width, this.cameras.main.height);

            const isMobile = this.cameras.main.width < 768;
            const targetKey = isMobile ? 'bgMobile' : 'bgDesktop';
            if (this.background.texture.key !== targetKey) {
                this.background.setTexture(targetKey);
            }
        }
        this.updateTray();
        this.updateTable();
        this.updateCharacters();
        if (this.restartButton) {

            this.restartButton.setPosition(
                this.cameras.main.centerX,
                this.cameras.main.centerY
            );

        }
    }
    calcCharacterScale(currentWidth) {
        const minWidth = 375;
        const maxWidth = 1920;
        const minScale = 0.5;
        const maxScale = 1.0;

        const clampedWidth = Phaser.Math.Clamp(currentWidth, minWidth, maxWidth);
        const t = (clampedWidth - minWidth) / (maxWidth - minWidth);
        return minScale + t * (maxScale - minScale);
    }
    calcMargin(currentWidth) {
        const minWidth = 375;
        const maxWidth = 1920;
        const minMargin = -50;
        const maxMargin = 200;

        const clampedWidth = Phaser.Math.Clamp(currentWidth, minWidth, maxWidth);
        const t = (clampedWidth - minWidth) / (maxWidth - minWidth);
        return minMargin + t * (maxMargin - minMargin);
    }
	calcTrayScale(currentWidth) {

    const minWidth = 375;
    const maxWidth = 1920;

    const minScale = 0.7;
    const maxScale = 1.25;


    const clampedWidth = Phaser.Math.Clamp(currentWidth, minWidth, maxWidth);


    const t = (clampedWidth - minWidth) / (maxWidth - minWidth);
    return minScale + t * (maxScale - minScale);
}
    calcCharactersYOffset() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        const minW = 375;
        const maxW = 1920;

        const clamped = Phaser.Math.Clamp(w, minW, maxW);
        const t = (clamped - minW) / (maxW - minW);

        return Phaser.Math.Linear(0, h * 0.1, t);
    }
    getCharacterUnderPointer(pointer) {

        for (const character of this.characters) {

            const bounds = character.sprite.getBounds();

            // Не учитываем последние 10% ширины справа
            bounds.width *= 0.9;

            if (Phaser.Geom.Rectangle.Contains(bounds, pointer.x, pointer.y)) {
                return character;
            }
        }

        return null;
    }
    calcBubbleOffset() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        const minW = 375;
        const maxW = 1920;

        const clamped = Phaser.Math.Clamp(w, minW, maxW);
        const t = (clamped - minW) / (maxW - minW);

        return Phaser.Math.Linear(0, h * 0.1, t);
    }
    showRestartButton() {

        if (this.restartButton) {
            return;
        }
        this.createBlurOverlay();
        const isMobile = this.cameras.main.width < 768;

        const frame = isMobile
            ? "button_mobile"
            : "button_desktop";

        this.restartButton = this.add.image(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            "textures",
            frame
        );

        this.restartButton.setDepth(100);

        this.restartButton.setInteractive({
            useHandCursor: true
        });

        this.restartButton.on("pointerdown", () => {
            if (this.blurOverlay) {
                this.blurOverlay.destroy();
                this.blurOverlay = null;
            }
            this.scene.restart();

        });

        // небольшое появление
        this.restartButton.setAlpha(0);

        this.tweens.add({
            targets: this.restartButton,
            alpha: 1,
            duration: 300
        });

    }
    createBlurOverlay() {

        if (this.blurOverlay) return;

        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        // стартуем с 0 alpha
        this.blurOverlay = this.add.rectangle(0, 0, w, h, 0xffffff, 1)
            .setOrigin(0, 0)
            .setDepth(90)
            .setAlpha(0);

        // убираем SCREEN (он мешает предсказуемости)
        this.blurOverlay.setBlendMode(Phaser.BlendModes.NORMAL);

        this.tweens.add({
            targets: this.blurOverlay,
            alpha: 0.25,
            duration: 400,
            ease: 'Sine.easeOut'
        });
    }
    animateHappy(character) {

        // чтобы не накапливались анимации
        this.tweens.killTweensOf(character.sprite);

        const baseY = character.sprite.y;

        this.tweens.add({
            targets: character.sprite,
            y: baseY - 20,
            duration: 200,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeOut'
        });
    }

    animateAngry(character) {

        this.tweens.killTweensOf(character.sprite);

        const baseX = character.sprite.x;

        this.tweens.add({
            targets: character.sprite,
            x: baseX + 10,
            duration: 80,
            yoyo: true,
            repeat: 4,
            ease: 'Sine.easeInOut'
        });
    }
    showSpeechBubble(character, type) {

        const isMobile = this.cameras.main.width < 768;

        const frame = type === "success"
            ? (isMobile ? "truly_mobile" : "truly_desktop")
            : (isMobile ? "untruly_mobile" : "untruly_desktop");

        const sprite = character.sprite;
        const bounds = sprite.getBounds();

        const bubble = this.add.image(
            sprite.x,
            0,
            "textures",
            frame
        );

        bubble.setDepth(200);
        bubble.setOrigin(0.5, 1);

        const offsetY = this.calcBubbleOffset();

        // 👇 ключевая логика
        bubble.y = bounds.top + offsetY;
        // --- clamp bubble inside screen horizontally ---

        this.time.delayedCall(0, () => {

            const cam = this.cameras.main;

            const halfWidth = bubble.displayWidth / 2;

            // текущий центр
            let x = bubble.x;

            const minX = halfWidth;
            const maxX = cam.width - halfWidth;

            // если вылезает — сдвигаем внутрь
            if (x < minX) {
                x = minX;
            }
            else if (x > maxX) {
                x = maxX;
            }

            // плавное или мгновенное применение
            bubble.x = x;
        });
        bubble.setAlpha(0);

        this.tweens.add({
            targets: bubble,
            alpha: 1,
            duration: 200
        });

        character.bubble = bubble;

        this.time.delayedCall(2000, () => {

            this.tweens.add({
                targets: bubble,
                alpha: 0,
                duration: 200,
                onComplete: () => {
                    bubble.destroy();
                    if (character.bubble === bubble) {
                        character.bubble = null;
                    }
                }
            });

        });
    }
}

/* END OF COMPILED CODE */

// You can write more code here
