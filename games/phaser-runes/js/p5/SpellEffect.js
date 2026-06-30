/**
 * SpellEffect - эффект активированного заклинания
 */
class SpellEffect {
    constructor(symbol) {
        this.symbol = symbol;
        this.startTime = Date.now();
        this.duration = 2000; // 2 секунды
        this.isActive = true;

        // Цвета заклинаний
        this.colors = {
            fire: { r: 255, g: 50, b: 0 },
            ice: { r: 0, g: 150, b: 255 },
            lightning: { r: 255, g: 255, b: 0 }
        };

        this.color = this.colors[symbol] || { r: 255, g: 255, b: 255 };
    }

    /**
     * Проверить, активен ли эффект
     */
    isAlive() {
        const elapsed = Date.now() - this.startTime;
        return elapsed < this.duration;
    }

    /**
     * Получить прозрачность (от 1 к 0)
     */
    getAlpha() {
        const elapsed = Date.now() - this.startTime;
        const progress = elapsed / this.duration;

        // Фейд-аут в конце
        return Math.max(0, 1 - progress);
    }

    /**
     * Отрисовать эффект поверх рисунка
     */
    draw(p, targetGraphics) {
        if (!this.isAlive()) {
            this.isActive = false;
            return;
        }

        const alpha = this.getAlpha();

        // Оверлей цвета заклинания
        p.push();
        p.fill(
            this.color.r,
            this.color.g,
            this.color.b,
            alpha * 100
        );
        p.noStroke();
        p.rect(0, 0, p.width, p.height);

        // Пульсирующая граница
        const pulse = Math.sin(Date.now() / 100) * 2;
        p.stroke(this.color.r, this.color.g, this.color.b);
        p.strokeWeight(3 + pulse);
        p.noFill();
        p.rect(5, 5, p.width - 10, p.height - 10);

        p.pop();
    }
}
