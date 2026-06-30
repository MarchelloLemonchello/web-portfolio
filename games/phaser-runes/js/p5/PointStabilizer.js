/**
 * PointStabilizer - стабилизирует рисуемые точки, убирает шум и дребезг
 */
class PointStabilizer {
    constructor(smoothingWindow = 5, maxDistance = 50) {
        this.smoothingWindow = smoothingWindow; // количество точек для усреднения
        this.maxDistance = maxDistance;          // максимальное расстояние для интерполяции
        this.rawPoints = [];                     // исходные точки
        this.smoothedPoints = [];                // сглаженные точки
    }

    /**
     * Добавить новую точку
     */
    addPoint(x, y) {
        this.rawPoints.push({ x, y });
        this.updateSmoothedPoints();
    }

    /**
     * Обновить сглаженные точки
     */
    updateSmoothedPoints() {
        this.smoothedPoints = [];

        for (let i = 0; i < this.rawPoints.length; i++) {
            // Получаем окно точек вокруг текущей (скользящее среднее)
            const windowStart = Math.max(0, i - Math.floor(this.smoothingWindow / 2));
            const windowEnd = Math.min(this.rawPoints.length, i + Math.floor(this.smoothingWindow / 2) + 1);
            
            const window = this.rawPoints.slice(windowStart, windowEnd);
            
            // Вычисляем среднее арифметическое в окне
            const avgX = window.reduce((sum, p) => sum + p.x, 0) / window.length;
            const avgY = window.reduce((sum, p) => sum + p.y, 0) / window.length;
            
            this.smoothedPoints.push({ x: avgX, y: avgY });
        }

        // Интерполируем разрывы
        this.interpolateGaps();
    }

    /**
     * Интерполировать точки в больших разрывах
     */
    interpolateGaps() {
        const result = [];

        for (let i = 0; i < this.smoothedPoints.length; i++) {
            result.push(this.smoothedPoints[i]);

            // Проверяем расстояние до следующей точки
            if (i < this.smoothedPoints.length - 1) {
                const current = this.smoothedPoints[i];
                const next = this.smoothedPoints[i + 1];
                const distance = this.distance(current, next);

                // Если разрыв больше максимального - интерполируем
                if (distance > this.maxDistance) {
                    const steps = Math.ceil(distance / (this.maxDistance * 0.8));
                    
                    for (let step = 1; step < steps; step++) {
                        const t = step / steps; // интерполяция от 0 до 1
                        const interpPoint = {
                            x: current.x + (next.x - current.x) * t,
                            y: current.y + (next.y - current.y) * t
                        };
                        result.push(interpPoint);
                    }
                }
            }
        }

        this.smoothedPoints = result;
    }

    /**
     * Расстояние между двумя точками
     */
    distance(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Получить все сглаженные точки
     */
    getPoints() {
        return this.smoothedPoints;
    }

    /**
     * Очистить
     */
    clear() {
        this.rawPoints = [];
        this.smoothedPoints = [];
    }

    /**
     * Получить только последние N точек (для визуализации)
     */
    getRecentPoints(count = 50) {
        return this.smoothedPoints.slice(-count);
    }
}
