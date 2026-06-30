
window.addEventListener('load', function() {

	var game = new Phaser.Game({
    "title": "Game1",
    "width": 1248,
    "height": 600,
    "type": Phaser.AUTO,
    "backgroundColor": "#88F",
    "parent": "game-container",
    "scale": {
        "mode": Phaser.Scale.FIT,
        "autoCenter": Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: "matter",
        matter: {
            debug: false,
            gravity: { y: 0 }
        }
    },
    render: {
        pixelArt: true,     // nearest-neighbor для текстур (без размытия)
        antialias: false,   // отключить сглаживание
        roundPixels: true   // рисовать по целым пикселям
    }
	});
	game.scene.add("Boot", Boot, true);
	
});

class Boot extends Phaser.Scene {

	preload() {
		this.load.pack("pack", "assets/pack.json");
	}

	create() {
		this.scene.start("Scene1");
	}

}
