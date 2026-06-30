/**
 * ParticleSystem - система партиклов для p5
 */
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    /**
     * Создать партикл в позиции
     */
    emit(x, y, color = { r: 255, g: 255, b: 255 }, count = 3) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                color: color,
                size: 2 + Math.random() * 2
            });
        }
    }

    /**
     * Обновить и отрисовать партикулы
     */
    update(p) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let particle = this.particles[i];

            // Физика
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1; // гравитация
            particle.life -= 0.02;

            // Рисуем
            p.push();
            p.fill(
                particle.color.r,
                particle.color.g,
                particle.color.b,
                particle.life * 255
            );
            p.noStroke();
            p.circle(particle.x, particle.y, particle.size);
            p.pop();

            // Удаляем мёртвые
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    /**
     * Очистить все партикулы
     */
    clear() {
        this.particles = [];
    }
}
