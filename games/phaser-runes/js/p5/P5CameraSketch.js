/**
 * P5CameraSketch - скетч p5 с поддержкой вебкамеры и рисования мышкой
 */
const P5CameraSketch = function(p) {
    let video;
    let handPose;
    let hands = [];
    let painting;
    let camWidth = 640;
    let camHeight = 480;

    // Стабилизатор точек
    let pointStabilizer = new PointStabilizer(5, 50);

    // Система партиклов
    let particleSystem = new ParticleSystem();

    // Эффект заклинания
    let spellEffect = null;

    // Режим ввода
    let inputMode = 'mouse';
    let cameraAvailable = false;

    // Логические состояния
    let isDrawing = false;

    // 🔥 НОВЫЕ ПЕРЕМЕННЫЕ ДЛЯ ТАЙМЕРА
    let palmActivationTimer = 0;
    let palmActivationDuration = 3000; // 3 секунды
    let isPalmDetected = false;
    let timerDirection = 1; // 1 = растёт, -1 = уменьшается

    // Для рисования правой рукой
    let lastRightHandX = null;
    let lastRightHandY = null;

    p.preload = function() {
        palmActivationDuration = 3000;
        
        if (typeof ml5 !== 'undefined') {
            handPose = ml5.handPose({ flipped: true });
        }
    };

    p.setup = function() {
        const container = document.querySelector('#p5-container');
        const fullW = container.offsetWidth;
        const fullH = container.offsetHeight;

        const targetWidth = Math.floor(fullW / 3);
        const aspect = camWidth / camHeight;
        const targetHeight = Math.floor(targetWidth / aspect);

        const canvas = p.createCanvas(targetWidth, targetHeight);
        canvas.parent('p5-container');

        const canvasElt = canvas.elt;
        canvasElt.style.position = 'absolute';
        canvasElt.style.top = '10px';
        canvasElt.style.right = '10px';
        canvasElt.style.border = '2px solid #00ff00';

        painting = p.createGraphics(p.width, p.height);
        painting.strokeWeight(10);
        painting.stroke(255, 255, 255);

        p.captureVideo();
    };

    p.captureVideo = function() {
        try {
            video = p.createCapture(p.VIDEO);
            video.size(camWidth, camHeight);
            video.hide();

            cameraAvailable = true;
            inputMode = 'hand';

            if (handPose) {
                handPose.detectStart(video, (results) => {
                    hands = results;
                });
            }

            console.log("Камера активирована. Режим: рисование рукой");
        } catch (e) {
            console.log("Камера недоступна. Режим: рисование мышкой");
            cameraAvailable = false;
            inputMode = 'mouse';
        }
    };

    p.draw = function() {
        p.background(220);

        if (cameraAvailable && video) {
            p.drawWithCamera();
        } else {
            p.drawWithMouse();
        }

        p.drawUI();
    };

    // ------------------- РИСОВАНИЕ С КАМЕРОЙ -------------------
    p.drawWithCamera = function() {
        const vidAspect = camWidth / camHeight;
        const canvasAspect = p.width / p.height;

        let drawW, drawH, offsetX, offsetY;

        if (canvasAspect > vidAspect) {
            drawH = p.height;
            drawW = drawH * vidAspect;
        } else {
            drawW = p.width;
            drawH = drawW / vidAspect;
        }

        offsetX = (p.width - drawW) / 2;
        offsetY = (p.height - drawH) / 2;

        // Зеркалим
        p.push();
        p.translate(p.width, 0);
        p.scale(-1, 1);
        const mirroredX = p.width - offsetX - drawW;
        p.image(video, mirroredX, offsetY, drawW, drawH);
        p.pop();

        // Руки
        if (hands.length > 0) {
            for (let hand of hands) {
                if (hand.confidence > 0.1) {
                    p.handleHandTracking(hand, offsetX, offsetY, drawW, drawH);
                }
            }
        } else {
            // 🔥 НЕ ВИДИТ ЛАДОНЬ - таймер уменьшается
            isPalmDetected = false;
            timerDirection = -1;
            palmActivationTimer -= 16;
            palmActivationTimer = Math.max(0, palmActivationTimer);
        }

        // Рисунок поверх с применением цвета эффекта
        if (spellEffect && spellEffect.isActive) {
            p.push();
            p.tint(
                spellEffect.color.r,
                spellEffect.color.g,
                spellEffect.color.b,
                255
            );
            p.image(painting, 0, 0);
            p.pop();
        } else {
            p.image(painting, 0, 0);
        }

        // Партикулы
        particleSystem.update(p);

        // Визуализация последних стабилизированных точек с дребезжанием
        const recent = pointStabilizer.getRecentPoints(50);
        
        if (spellEffect && spellEffect.isActive) {
            p.fill(spellEffect.color.r, spellEffect.color.g, spellEffect.color.b);
        } else {
            p.fill(255, 255, 255);
        }
        
        p.noStroke();
        for (let pt of recent) {
            const jitter = (Math.random() - 0.5) * 2;
            p.rect(pt.x - 4 + jitter, pt.y - 4 + jitter, 8, 8);
        }

        // 🔥 ТАЙМЕР АКТИВАЦИИ (всегда рисуется если > 0)
        p.drawActivationTimer();

        // Кнопка очистки
        p.drawClearButton();

        // Эффект заклинания
        if (spellEffect && spellEffect.isActive) {
            spellEffect.draw(p, painting);
        }
    };

    // ------------------- РИСОВАНИЕ МЫШКОЙ -------------------
    p.drawWithMouse = function() {
        p.background(255);

        if (spellEffect && spellEffect.isActive) {
            p.push();
            p.tint(
                spellEffect.color.r,
                spellEffect.color.g,
                spellEffect.color.b,
                255
            );
            p.image(painting, 0, 0);
            p.pop();
        } else {
            p.image(painting, 0, 0);
        }

        particleSystem.update(p);
        p.drawActivateButton();

        if (spellEffect && spellEffect.isActive) {
            spellEffect.draw(p, painting);
        }
    };

    // 🔥 ОБНОВЛЁННЫЙ handleHandTracking()
    p.handleHandTracking = function(hand, offsetX, offsetY, drawW, drawH) {
        const transformPoint = (point) => {
            const screenX = offsetX + (point.x / camWidth) * drawW;
            const screenY = offsetY + (point.y / camHeight) * drawH;
            return { x: screenX, y: screenY };
        };

        // Правая рука - рисование
        if (hand.handedness === 'Right') {
            const index = hand.index_finger_tip;
            const thumb = hand.thumb_tip;

            const indexPt = transformPoint(index);
            const thumbPt = transformPoint(thumb);

            const d = p.dist(indexPt.x, indexPt.y, thumbPt.x, thumbPt.y);

            if (d < 30) {
                pointStabilizer.addPoint(indexPt.x, indexPt.y);

                const smoothed = pointStabilizer.getPoints();
                if (smoothed.length > 1) {
                    const prev = smoothed[smoothed.length - 2];
                    const curr = smoothed[smoothed.length - 1];
                    painting.line(prev.x, prev.y, curr.x, curr.y);

                    particleSystem.emit(
                        curr.x,
                        curr.y,
                        { r: 255, g: 200, b: 100 },
                        2
                    );
                }

                lastRightHandX = indexPt.x;
                lastRightHandY = indexPt.y;
                isDrawing = true;
            } else {
                lastRightHandX = null;
                lastRightHandY = null;
                isDrawing = false;
            }
        }

        // Левая рука - активация
        if (hand.handedness === 'Left') {
            const palmOpen = p.isPalmOpen(hand, offsetX, offsetY, drawW, drawH);

            if (palmOpen) {
                // Ладонь открыта - таймер РАСТЁТ
                isPalmDetected = true;
                timerDirection = 1;
                palmActivationTimer += 16;
                palmActivationTimer = Math.min(palmActivationTimer, palmActivationDuration);

                // Партикулы из открытой ладони
                const wristPt = transformPoint(hand.wrist);
                particleSystem.emit(wristPt.x, wristPt.y, { r: 255, g: 255, b: 255 }, 1);
            } else {
                // Ладонь закрыта - таймер УБЫВАЕТ
                isPalmDetected = false;
                timerDirection = -1;
                palmActivationTimer -= 16;
                palmActivationTimer = Math.max(0, palmActivationTimer);
            }

            // Активация при полном таймере
            if (palmActivationTimer >= palmActivationDuration) {
                console.log("Руна активирована!");
                p.activateSymbol();
                palmActivationTimer = 0;
                isPalmDetected = false;
            }
        }
    };

    // ------------------- ПРОВЕРКА ОТКРЫТОЙ ЛАДОНИ -------------------
    p.isPalmOpen = function(hand, offsetX, offsetY, drawW, drawH) {
        const transformPoint = (point) => {
            const screenX = offsetX + (point.x / camWidth) * drawW;
            const screenY = offsetY + (point.y / camHeight) * drawH;
            return { x: screenX, y: screenY };
        };

        const keypoints = hand.keypoints;
        const wrist = transformPoint(keypoints[0]);

        const indexTip = transformPoint(keypoints[8]);
        const middleTip = transformPoint(keypoints[12]);
        const ringTip = transformPoint(keypoints[16]);
        const pinkyTip = transformPoint(keypoints[20]);

        const distIndex = p.dist(wrist.x, wrist.y, indexTip.x, indexTip.y);
        const distMiddle = p.dist(wrist.x, wrist.y, middleTip.x, middleTip.y);
        const distRing = p.dist(wrist.x, wrist.y, ringTip.x, ringTip.y);
        const distPinky = p.dist(wrist.x, wrist.y, pinkyTip.x, pinkyTip.y);

        return distIndex > 60 && distMiddle > 60 && distRing > 60 && distPinky > 60;
    };

    // 🔥 НОВЫЙ drawActivationTimer()
    p.drawActivationTimer = function() {
        if (palmActivationTimer <= 0) return; // исчезает при 0
        
        const progress = palmActivationTimer / palmActivationDuration;
        const timeRemaining = Math.max(0, progress * 3).toFixed(1);

        const centerX = p.width / 2;
        const centerY = p.height / 2;
        const baseRadius = 60;
        
        // Пульсация при уменьшении
        const pulse = timerDirection === 1 ? 1 : Math.sin(Date.now() / 150) * 0.4 + 0.6;
        const radius = baseRadius * pulse;

        // Фон таймера (меняет цвет по направлению)
        const bgColor = timerDirection === 1 ? [255, 100, 100] : [100, 100, 255];
        p.noStroke();
        p.fill(bgColor[0], bgColor[1], bgColor[2], 120);
        p.circle(centerX, centerY, radius * 2);

        // Полоса прогресса
        p.stroke(timerDirection === 1 ? [255, 50, 50] : [50, 50, 255]);
        p.strokeWeight(5);
        p.noFill();
        p.arc(
            centerX, centerY,
            radius * 2, radius * 2,
            -p.PI / 2,
            -p.PI / 2 + p.TWO_PI * progress
        );

        // Текст с временем
        p.fill(255);
        p.textSize(28);
        p.textAlign(p.CENTER, p.CENTER);
        p.text(timeRemaining + 's', centerX, centerY);

        // Инструкция
        p.textSize(14);
        p.text(
            timerDirection === 1 ? 
            'Держите ладонь!' : 
            'Откройте ладонь!', 
            centerX, centerY + 45
        );
    };

    // ------------------- КНОПКА ОЧИСТКИ -------------------
    p.drawClearButton = function() {
        const btnX = p.width / 2;
        const btnY = p.height - 20;
        const btnW = 100;
        const btnH = 25;

        p.fill(200, 100, 100);
        p.stroke(255, 0, 0);
        p.strokeWeight(2);
        p.rect(btnX - btnW / 2, btnY - btnH / 2, btnW, btnH);

        p.fill(255);
        p.noStroke();
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(11);
        p.text('Очистить', btnX, btnY);

        if (p.mouseIsPressed &&
            p.mouseX > btnX - btnW / 2 &&
            p.mouseX < btnX + btnW / 2 &&
            p.mouseY > btnY - btnH / 2 &&
            p.mouseY < btnY + btnH / 2) {
            p.clearDrawing();
        }
    };

    p.clearDrawing = function() {
        console.log("Рисунок очищен");
        painting.clear();
        pointStabilizer.clear();
        particleSystem.clear();
        lastRightHandX = null;
        lastRightHandY = null;
    };

    // ------------------- КНОПКА АКТИВАЦИИ ДЛЯ МЫШИ -------------------
    p.drawActivateButton = function() {
        const btnX = p.width / 2;
        const btnY = p.height - 40;
        const btnW = 150;
        const btnH = 40;

        p.fill(100, 200, 100);
        p.rect(btnX - btnW / 2, btnY - btnH / 2, btnW, btnH);

        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(14);
        p.text('Активировать', btnX, btnY);

        if (p.mouseIsPressed &&
            p.mouseX > btnX - btnW / 2 &&
            p.mouseX < btnX + btnW / 2 &&
            p.mouseY > btnY - btnH / 2 &&
            p.mouseY < btnY + btnH / 2) {
            p.activateSymbol();
        }
    };

    // ------------------- UI -------------------
    p.drawUI = function() {
        p.fill(0);
        p.textSize(10);
        p.textAlign(p.LEFT);

        if (cameraAvailable) {
            p.text('Рисуйте: правой рукой (большой+указательный)', 5, 15);
            p.text('Активируйте: левой рукой (открытая ладонь 3 сек)', 5, 25);
        } else {
            p.text('Режим: рисование мышкой', 5, 15);
        }

        p.text('ESC - закрыть', 5, p.height - 5);
    };

    // ------------------- АКТИВАЦИЯ СИМВОЛА -------------------
    p.activateSymbol = function() {
        const stabilizedPoints = pointStabilizer.getPoints();

        if (!stabilizedPoints || stabilizedPoints.length < 5) {
            console.log("Слишком мало точек для анализа: " + (stabilizedPoints ? stabilizedPoints.length : 0));
            return;
        }

        const recognizer = new SymbolRecognizer();
        const result = recognizer.recognize(stabilizedPoints);

        console.log("Распознан символ: " + result.symbol);
        console.log("Расстояние: " + result.distance);
        console.log("Уверенность: " + (result.confidence * 100).toFixed(1) + "%");

        if (result.symbol) {
            spellEffect = new SpellEffect(result.symbol);
        }

        p.notifySymbolRecognized(result.symbol, result.confidence);

        setTimeout(() => {
            painting.clear();
            pointStabilizer.clear();
            particleSystem.clear();
            lastRightHandX = null;
            lastRightHandY = null;
        }, 2500);
    };

    p.notifySymbolRecognized = function(symbol, confidence) {
        window.lastRecognizedSymbol = symbol;
        window.lastSymbolConfidence = confidence;
    };

    // ------------------- МЫШЬ -------------------
    p.mouseDragged = function() {
        if (!cameraAvailable && p.mouseButton === p.LEFT) {
            painting.line(p.pmouseX, p.pmouseY, p.mouseX, p.mouseY);
            pointStabilizer.addPoint(p.mouseX, p.mouseY);

            particleSystem.emit(p.mouseX, p.mouseY, { r: 255, g: 200, b: 100 }, 1);

            return false;
        }
    };

    // ------------------- КЛАВИШИ -------------------
    p.keyPressed = function() {
        if (p.key === 'Escape') {
            p5Manager.closeCamera();
            return false;
        }
    };
};
