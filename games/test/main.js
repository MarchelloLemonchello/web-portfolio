
window.addEventListener('load', function() {

	var game = new Phaser.Game({
	    "title": "Test",
	    "width": 1920,   // было 800
	    "height": 1080,  // было 450
	    "type": Phaser.AUTO,
	    "backgroundColor": "#88F",
	    "parent": "game-container",
	    "scale": {
	        "mode": Phaser.Scale.RESIZE,
	        "autoCenter": Phaser.Scale.CENTER_BOTH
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
