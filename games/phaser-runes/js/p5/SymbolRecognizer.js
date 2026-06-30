/**
 * SymbolRecognizer - распознавание нарисованных символов через Хаусдорфово расстояние
 */
class SymbolRecognizer {
    constructor() {
        this.symbols = {
            fire: [
                {x:0, y:100},
                {x:10, y:90},
                {x:20, y:80},
                {x:30, y:70},
                {x:40, y:60},
                {x:50, y:50},
                {x:60, y:40},
                {x:70, y:30},
                {x:80, y:20},
                {x:90, y:10},
                {x:100, y:0},
                {x:90, y:0},
                {x:80, y:0},
                {x:70, y:0},
                {x:60, y:0},
                {x:50, y:0},
                {x:40, y:0},
                {x:30, y:0},
                {x:20, y:0},
                {x:10, y:0},
                {x:0, y:0},
                {x:10, y:10},
                {x:20, y:20},
                {x:30, y:30},
                {x:40, y:40},
                {x:50, y:50},
                {x:60, y:60},
                {x:70, y:70},
                {x:80, y:80},
                {x:90, y:90},
                {x:100, y:100}
            ],
            ice: [
                {x:0, y:0},
                {x:0, y:10},
                {x:0, y:20},
                {x:0, y:30},
                {x:0, y:40},
                {x:0, y:50},
                {x:0, y:60},
                {x:0, y:70},
                {x:0, y:80},
                {x:0, y:90},
                {x:0, y:100},
                {x:10, y:100},
                {x:20, y:100},
                {x:30, y:100},
                {x:40, y:100},
                {x:50, y:100},
                {x:60, y:100},
                {x:70, y:100},
                {x:80, y:100},
                {x:90, y:100},
                {x:100, y:100},
                {x:100, y:90},
                {x:100, y:80},
                {x:100, y:70},
                {x:100, y:60},
                {x:100, y:50},
                {x:100, y:40},
                {x:100, y:30},
                {x:100, y:20},
                {x:100, y:10},
                {x:100, y:0}
            ],
            lightning: [
                {x:0, y:100},
                {x:5, y:90},
                {x:10, y:80},
                {x:15, y:70},
                {x:20, y:60},
                {x:25, y:50},
                {x:30, y:40},
                {x:35, y:30},
                {x:40, y:20},
                {x:45, y:10},
                {x:50, y:0},
                {x:55, y:10},
                {x:60, y:20},
                {x:65, y:30},
                {x:70, y:40},
                {x:75, y:50},
                {x:80, y:60},
                {x:85, y:70},
                {x:90, y:80},
                {x:95, y:90},
                {x:100, y:100}
            ]
        };
    }

    /**
     * Вычислить расстояние между двумя точками
     */
    distance(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Вычислить Хаусдорфово расстояние между двумя наборами точек
     */
    hausdorffDistance(points1, points2) {
        const distances1 = points1.map(p1 => {
            return Math.min(...points2.map(p2 => this.distance(p1, p2)));
        });

        const distances2 = points2.map(p2 => {
            return Math.min(...points1.map(p1 => this.distance(p1, p2)));
        });

        const maxDist1 = Math.max(...distances1);
        const maxDist2 = Math.max(...distances2);

        return Math.max(maxDist1, maxDist2);
    }

    /**
     * Нормализовать точки под диапазон 0-100
     */
    normalize(points) {
        if (points.length === 0) return [];

        const xs = points.map(p => p.x);
        const ys = points.map(p => p.y);
        const minX = Math.min(...xs);
        const minY = Math.min(...ys);
        const maxX = Math.max(...xs);
        const maxY = Math.max(...ys);

        const width = maxX - minX || 1;
        const height = maxY - minY || 1;
        const scale = Math.max(width, height);

        return points.map(p => ({
            x: ((p.x - minX) / scale) * 100,
            y: ((p.y - minY) / scale) * 100
        }));
    }

    /**
     * Распознать символ
     */
    recognize(drawnPoints, threshold = 50) {
        if (drawnPoints.length < 5) {
            return { symbol: null, distance: Infinity, confidence: 0 };
        }

        const normalized = this.normalize(drawnPoints);
        let bestSymbol = null;
        let bestDistance = Infinity;

        for (const [symbolName, symbolPoints] of Object.entries(this.symbols)) {
            const symbolNorm = this.normalize(symbolPoints);
            const dist = this.hausdorffDistance(normalized, symbolNorm);

            if (dist < bestDistance) {
                bestDistance = dist;
                bestSymbol = symbolName;
            }
        }

        const confidence = Math.max(0, 1 - (bestDistance / threshold));
		console.log(bestDistance)
        return {
            symbol: confidence > 0.3 ? bestSymbol : null,
            distance: bestDistance,
            confidence: confidence
        };
    }
}
