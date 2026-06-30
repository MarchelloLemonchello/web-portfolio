/**
 * NotificationSystem - простая система уведомлений
 */
class NotificationSystem {
    constructor(scene) {
        this.scene = scene;
        this.currentNotification = null;
        this.displayDuration = 5000; // 5 секунд
    }

    /**
     * Показать уведомление
     */
    show(message) {
        // Удаляем старое уведомление если оно есть
        if (this.currentNotification) {
            this.currentNotification.destroy();
        }

        console.log("Показываю уведомление: " + message);

        // Создаём текст в левом верхнем углу
        this.currentNotification = this.scene.add.text(
            410,
            200,
            message,
            {
                font: 'bold 12px Arial',
                fill: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 5, y: 3 },
                borderRadius: 5
            }
        );

        // Фиксируем на экране (не следит за камерой)
        this.currentNotification.setScrollFactor(0);
        this.currentNotification.setDepth(99999);

        // Автоматически удаляем через 5 секунд
        this.scene.time.delayedCall(this.displayDuration, () => {
            if (this.currentNotification) {
                this.currentNotification.destroy();
                this.currentNotification = null;
            }
        });
    }
}
