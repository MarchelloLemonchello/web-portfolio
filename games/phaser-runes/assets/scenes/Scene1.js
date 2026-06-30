// You can write more code here

class Player {
	constructor(playerObject, sceneContext) {
		this.playerObject = playerObject
		this.sceneContext = sceneContext
		this.directionX = 0
		this.directionY = 1
		this.rotateIndex = 1
	}
	
	rotateUpdate() {
		if (this.directionX === 0 && this.directionY === 0) {
			this.playerObject.setFrame(this.playerObject.name + 1);
		}
		
		if (this.directionX === 0 && this.directionY === 1) {
			this.playerObject.setFrame(this.playerObject.name + 1);
		}
		
		if (this.directionX === 1 && this.directionY === 1) {
			this.playerObject.setFrame(this.playerObject.name + 8);
		}
		
		if (this.directionX === 1 && this.directionY === 0) {
			this.playerObject.setFrame(this.playerObject.name + 2);
		}
		
		if (this.directionX === 1 && this.directionY === -1) {
			this.playerObject.setFrame(this.playerObject.name + 6);
		}
		
		if (this.directionX === 0 && this.directionY === -1) {
			this.playerObject.setFrame(this.playerObject.name + 3);
		}
		
		if (this.directionX === -1 && this.directionY === -1) {
			this.playerObject.setFrame(this.playerObject.name + 5);
		}
		
		if (this.directionX === -1 && this.directionY === 0) {
			this.playerObject.setFrame(this.playerObject.name + 4);
		}
		
		if (this.directionX === -1 && this.directionY === 1) {
			this.playerObject.setFrame(this.playerObject.name + 7);
		}
		
		if (this.directionX === 1 && this.directionY === -1) {
			this.playerObject.setFrame(this.playerObject.name + 6);
		}
		
		this.isNeedToTurn = false
	}
	
	update () {
		this.move()
	}
	
	move() {
	    let vx = 0;
    	let vy = 0;
		//вниз
		if (this.sceneContext.cursors.down.isDown) {
			if (this.directionY !== 1) {
				this.directionY = 1
				this.isNeedToTurn = true
			}
			vy += 1;
		} else if (this.directionY !== 0 && this.directionY !== -1) {
			this.directionY = 0
			this.isNeedToTurn = true
		}
		
		//вверх
		if (this.sceneContext.cursors.up.isDown) {
			if (this.directionY !== -1) {
				this.directionY = -1
				this.isNeedToTurn = true
			}
			vy -= 1;
		} else if (this.directionY !== 0 && this.directionY !== 1) {
			this.directionY = 0
			this.isNeedToTurn = true
		}
		
		//вправо
		if (this.sceneContext.cursors.right.isDown) {
			if (this.directionX !== 1) {
				this.directionX = 1
				this.isNeedToTurn = true
			}
			vx += 1;
		} else if (this.directionX !== 0 && this.directionX !== -1) {
			this.directionX = 0
			this.isNeedToTurn = true
		}
		
		//влево
		if (this.sceneContext.cursors.left.isDown) {
			if (this.directionX !== -1) {
				this.directionX = -1
				this.isNeedToTurn = true
			}
			vx -= 1;
		} else if (this.directionX !== 0 && this.directionX !== 1) {
			this.directionX = 0
			this.isNeedToTurn = true
		}
		
		this.playerObject.setVelocity(vx, vy);
		
		if (this.isNeedToTurn) {
			this.rotateUpdate()
		}
	}
}

class Scene1 extends Phaser.Scene {

    constructor() {
        super("Scene1");
    }

    preload() {
        this.load.pack("pack", "assets/pack.json");
   		this.load.xml("backShape", "assets/backV.svg");
    }

    create() {
		_create.call(this);

		this.cursors = this.input.keyboard.createCursorKeys();
		
		// ---- СИСТЕМА УВЕДОМЛЕНИЙ ----
	    this.notificationSystem = new NotificationSystem(this);

		this.fWizard = this.matter.add.sprite(340, 440, "textures", "wizard1", {
			shape: { type: 'circle', radius: 12 }
		});
		this.fWizard.setFixedRotation();
		this.fWizard.name = "wizard";

		// ---- КОЛЛИЗИЯ ФОНА ИЗ SVG ----
		this.setupBackgroundCollision();
		
	    // ---- ЗКУМ И СЛЕДОВАНИЕ КАМЕРЫ ----
	    this.cameras.main.setZoom(3);  // зум в 4 раза
	    this.cameras.main.startFollow(this.fWizard);  // следить за игроком

	    // ограничиваем камеру границами карты
	    this.cameras.main.setBounds(0, 0, 1248, 508);

		// ---- ИНИЦИАЛИЗАЦИЯ ИНТЕРАКТИВНЫХ ОБЪЕКТОВ ----
        this.setupMagicStick();
        this.setupVines();
        this.setupVinesBurningEffect(); // 🔥 НОВОЕ: Эффект горения лозы

	    this.time.addEvent({
	        delay: 100,
	        callback: this.checkVinesProximity,
	        callbackScope: this,
	        loop: true
	    });

		this.CustomPlayer = new Player(this.fWizard, this);
	}

	setupBackgroundCollision() {
		const back = this.fBack;
		const svgData = this.cache.xml.get("backShape");

		if (!svgData) {
			console.error("SVG backV.svg не загружен");
			return;
		}

		const pathElement = svgData.getElementsByTagName("path")[0];
		if (!pathElement) {
			console.error("В SVG нет <path> для коллизии");
			return;
		}

		const MatterLib = Phaser.Physics.Matter.Matter;

		// исходные вершины из SVG
		const verts = MatterLib.Svg.pathToVertices(pathElement, 8);

		// нормализуем вершины
		const xs = verts.map(v => v.x);
		const ys = verts.map(v => v.y);
		const minX = Math.min(...xs);
		const minY = Math.min(...ys);

		const normVerts = verts.map(v => ({
			x: v.x - minX,
			y: v.y - minY
		}));

		// создаём тело
		let body = MatterLib.Bodies.fromVertices(0, 0, normVerts, { isStatic: true });
		MatterLib.Body.scale(body, 2, 2);
		MatterLib.Body.setPosition(body, { x: back.x + 748 , y: back.y + 398  });

		// ВАЖНО: добавляем тело в мир, но НЕ привязываем к back
		// это оставит back на месте и не переместит его
		this.matter.world.add(body);

		console.log("Коллизия фона создана");
	}

	
	setupMagicStick() {
		// Настраиваем магическую палочку
		this.fMagicStick.setInteractive();
		
		// Состояние палочки
		this.magicStickPicked = false;
		this.isNearMagicStick = false;
		
		// Graphics для обводки
		this.glowGraphics = this.add.graphics();
		this.glowGraphics.setDepth(1000); // поверх всего
		
		// Проверяем близость к палочке каждый кадр
		this.time.addEvent({
			delay: 100, // проверяем 10 раз в секунду
			callback: this.checkMagicStickProximity,
			callbackScope: this,
			loop: true
		});

		// Слушаем клавишу E
		this.eKey = this.input.keyboard.addKey('E');
	}

	checkMagicStickProximity() {
		if (this.magicStickPicked) return;

		const playerBounds = this.fWizard.getBounds();
		const stickBounds = this.fMagicStick.getBounds();
		
		// Проверяем пересечение прямоугольников
		this.isNearMagicStick = Phaser.Geom.Rectangle.Overlaps(playerBounds, stickBounds);
		
		// Обводка появляется/исчезает
		if (this.isNearMagicStick) {
			this.showMagicStickGlow();
		} else {
			this.hideMagicStickGlow();
		}
	}

	showMagicStickGlow() {
		this.glowGraphics.clear();
		
		// Жёлтая обводка вокруг палочки
		const stickBounds = this.fMagicStick.getBounds();
		this.glowGraphics.lineStyle(4, 0xffff00, 1);
		this.glowGraphics.strokeRect(
			stickBounds.x - 8, 
			stickBounds.y - 8, 
			stickBounds.width + 16, 
			stickBounds.height + 16
		);
		
		// Дополнительный эффект пульсации
		this.glowGraphics.lineStyle(2, 0xffffff, 0.8);
		this.glowGraphics.strokeRect(
			stickBounds.x - 12, 
			stickBounds.y - 12, 
			stickBounds.width + 24, 
			stickBounds.height + 24
		);
	}

	hideMagicStickGlow() {
		this.glowGraphics.clear();
	}

	
	pickupMagicStick() {
	    console.log("🪄 МАГИЧЕСКАЯ ПАЛОЧКА ПОДОБРАНА!");
	    
	    this.magicStickPicked = true;
	    this.isNearMagicStick = false;
	    
	    // Показываем палочку снова, но теперь привязываем к игроку
	    this.fMagicStick.setVisible(true);
	    
	    // Позиционируем палочку рядом с игроком (справа сверху)
	    this.fMagicStick.setPosition(
	        this.fWizard.x - 15,  
	        this.fWizard.y  
	    );
	    
	    // Устанавливаем правильный слой (поверх игрока)
	    this.fMagicStick.setDepth(10);
	    
	    this.hideMagicStickGlow();
		this.notificationSystem.show('Палочка подобрана!');
	}
	
    // ← МЕТОД ДЛЯ ЛОЗЫ
    setupVines() {
        // Настраиваем лозу
        this.fVines.setInteractive();
        
        // Состояние лозы
        this.vinesBurned = false;
        this.isNearVines = false;
        
        // Graphics для обводки ЛОЗЫ (отдельный от палочки)
        this.vinesGlowGraphics = this.add.graphics();
        this.vinesGlowGraphics.setDepth(1000);
    }

    // ← МЕТОД ПРОВЕРКИ БЛИЗОСТИ ЛОЗЫ
    checkVinesProximity() {
        if (this.vinesBurned) return;

        const playerBounds = this.fWizard.getBounds();
        const vinesBounds = this.fVines.getBounds();
        
        this.isNearVines = Phaser.Geom.Rectangle.Overlaps(playerBounds, vinesBounds);
        
        if (this.isNearVines) {
            this.showVinesGlow();
        } else {
            this.hideVinesGlow();
        }
    }

    // ← МЕТОДЫ ДЛЯ ОБВОДКИ ЛОЗЫ
    showVinesGlow() {
        this.vinesGlowGraphics.clear();
        
        // Красная обводка для лозы (отличается от жёлтой палочки)
        const vinesBounds = this.fVines.getBounds();
        this.vinesGlowGraphics.lineStyle(5, 0xff4444, 1);  // красный цвет
        this.vinesGlowGraphics.strokeRect(
            vinesBounds.x - 10, 
            vinesBounds.y - 10, 
            vinesBounds.width + 20, 
            vinesBounds.height + 20
        );
        
        // Эффект горения
        this.vinesGlowGraphics.lineStyle(3, 0xffaa00, 0.9);  // оранжевый
        this.vinesGlowGraphics.strokeRect(
            vinesBounds.x - 15, 
            vinesBounds.y - 15, 
            vinesBounds.width + 30, 
            vinesBounds.height + 30
        );
    }

    hideVinesGlow() {
        this.vinesGlowGraphics.clear();
    }

	// 🔥 УПРОЩЕННЫЙ ЭФФЕКТ ГОРЕНИЯ ЛОЗЫ
	setupVinesBurningEffect() {
	    // Graphics для партикулов огня
	    this.vinesBurnGraphics = this.add.graphics();
	    this.vinesBurnGraphics.setDepth(1001);
	    
	    // Массив партикулов огня
	    this.vinesFireParticles = [];
	    
	    // Состояние горения
	    this.vinesBurning = false;
	    this.vinesBurnStartTime = 0;
	    this.vinesBurnDuration = 2500; // 2.5 секунды
	    
	    console.log("Эффект горения лозы готов (только партикулы)");
	}
	
	burnVines() {
	    console.log("Лоза загорается!");
	    this.notificationSystem.show('Проход открыт!');
	    
	    this.vinesBurned = true;
	    this.isNearVines = false;
	    this.vinesBurning = true;
	    this.vinesBurnStartTime = this.time.now;
	    
	    // МАССОВЫЙ ВЫБРОС ОГНЯ!
	    for (let i = 0; i < 50; i++) {
	        this.createFireParticleMassive();
	    }
	    
	    // Запускаем анимацию
	    this.time.addEvent({
	        delay: 30, // чаще для плавности
	        callback: this.updateVinesBurning,
	        callbackScope: this,
	        loop: true
	    });
	    
	    this.hideVinesGlow();
	}
	
	updateVinesBurning() {
	    if (!this.vinesBurning) return;
	    
	    const elapsed = this.time.now - this.vinesBurnStartTime;
	    const progress = elapsed / this.vinesBurnDuration;
	    
	    // Очищаем графику
	    this.vinesBurnGraphics.clear();
	    
	    if (progress >= 1) {
	        // Горение закончилось
	        this.vinesBurning = false;
	        this.vinesFireParticles = [];
	        this.fVines.setVisible(false);
	        return;
	    }
	    
	    // Постоянно создаём новые партикулы огня
	    if (Math.random() < 0.8) { // 80% кадров
	        this.createFireParticleMassive();
	    }
	    
	    // Обновляем все партикулы
	    this.updateFireParticles();
	    
	    // Лоза темнеет со временем
	    const fadeProgress = Math.min(1, progress * 1.5);
	    this.fVines.setAlpha(1 - fadeProgress);
	}
	
	createFireParticleMassive() {
	    const vinesBounds = this.fVines.getBounds();
	    const x = vinesBounds.x + Math.random() * vinesBounds.width;
	    const y = vinesBounds.y + Math.random() * vinesBounds.height;
	    
	    // Создаём 3-8 партикулов за раз!
	    const count = 3 + Math.floor(Math.random() * 6);
	    
	    for (let i = 0; i < count; i++) {
	        const particle = {
	            x: x,
	            y: y,
	            vx: (Math.random() - 0.5) * 6,
	            vy: -Math.random() * 4 - 1,
	            life: 1,
	            size: 3 + Math.random() * 4,
	            maxLife: 1
	        };
	        
	        this.vinesFireParticles.push(particle);
	    }
	}
	
	updateFireParticles() {
	    for (let i = this.vinesFireParticles.length - 1; i >= 0; i--) {
	        let particle = this.vinesFireParticles[i];
	        
	        particle.x += particle.vx;
	        particle.y += particle.vy;
	        particle.vy += 0.2; // гравитация
	        particle.life -= 0.03;
	        particle.size *= 0.98;
	        
	        // ИСПРАВЛЕНО: Используем HEX цвета вместо HSL строк
	        const alpha = particle.life;
	        const hueShift = (1 - particle.life) * 30;
	        
	        // Жёлтый → Оранжевый → Красный градиент
	        this.vinesBurnGraphics.fillGradientStyle(
	            Phaser.Display.Color.GetColor(255, 255 - hueShift * 2, 0),      // яркий жёлтый
	            Phaser.Display.Color.GetColor(255, 150 - hueShift, 0),           // оранжевый
	            Phaser.Display.Color.GetColor(255, 80 - hueShift * 0.5, 0),      // тёмно-оранжевый
	            Phaser.Display.Color.GetColor(150, 50, 0),                       // тёмно-красный
	            alpha
	        );
	        this.vinesBurnGraphics.fillCircle(particle.x, particle.y, particle.size);
	        
	        // Удаляем мёртвые
	        if (particle.life <= 0 || particle.size < 0.5) {
	            this.vinesFireParticles.splice(i, 1);
	        }
	    }
	}

	interactWithVines() {
	    if (!this.magicStickPicked) {
	        this.notificationSystem.show('Проход закрыт!');
	        return;
	    }
	    
	    console.log("Активирую рунное заклинание!");
	    this.notificationSystem.show('Нарисуйте символ огня!');
	    
	    p5Manager.openCamera(this);
	}
	
	update() {
	    this.CustomPlayer.update();
	    
	    // Подбор палочки по клавише E
	    if (this.isNearMagicStick && Phaser.Input.Keyboard.JustDown(this.eKey) && !this.magicStickPicked) {
	        this.pickupMagicStick();
	    }
        if (this.isNearVines && Phaser.Input.Keyboard.JustDown(this.eKey)) {
            this.interactWithVines();
        }
	    // Если палочка подобрана - обновляем её позицию и поворот
	    if (this.magicStickPicked) {
	        this.updateMagicStickPosition();
	    }
	}
	
	updateMagicStickPosition() {
	    if (!this.magicStickPicked) return;
	    
	    this.fMagicStick.setPosition(
	        this.fWizard.x - 15,  
	        this.fWizard.y   
	    );
	}

}

/* START OF COMPILED CODE */

function _create() {

	var back = this.add.image(0.0, 0.0, "textures", "back");
	back.setOrigin(0.0, 0.0);
	back.setScale(2.0, 2.0);
	
	var magicStick = this.add.image(992.0, 240.0, "textures", "magicStick");
	
	var vines = this.add.image(336.0, 208.0, "textures", "vines");
	vines.setScale(2.0, 2.0);
	
	this.fBack = back;
	this.fMagicStick = magicStick;
	this.fVines = vines;
	
}

/* END OF COMPILED CODE */

// You can write more code here
