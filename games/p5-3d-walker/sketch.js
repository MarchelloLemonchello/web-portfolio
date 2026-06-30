var mapSize = 16
var mapScale = 10
var mapRange = mapSize * mapScale
var mapSpeed = (mapScale/2)/10

var b = {x:0,y:0}
var l
var fps

var mmap = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,0,1,1,1,0,1,1,1,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,1,1,1,1,0,1,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,1,1,1,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,0,0,1,0,0,0,1,0,0,1,0,0,0,1],
    [1,0,0,0,1,0,0,0,1,1,0,1,1,0,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
]

var user = {x:2, y:10}
var offuser = {x:user.x, y:user.y}
var ux
var uy
var userAngle
var userSpeed = 0.08
var lookLength = 15 // дальность прорисовки
var screenResolution = 300  // разрешение экрана
var viewingAngle = 1
var rotateSpeed = 0.04
var beamLength

var defX
var defY

function setup() {
    createCanvas(600, 600);
    userAngle = -1
}

function drawMap () {
    fill(255)
    strokeWeight(1)
    stroke(0)

    for (var row=0; row<mapSize; row++) {
        for (var col=0; col<mapSize; col++) {
            if (mmap[row][col]) {
                rect(col*5,row*5,5,5)
            }
        }
    }

    fill (200,0,0)
    stroke(200,0,0)
    if (mmap[Math.trunc((user.y+0.5))][Math.trunc((user.x+0.5))]) stroke(0,200,0)
    ux = user.x*5 +2.5
    uy = user.y*5 +2.5
    ellipse(ux,uy,5,5)
    line(ux,uy,ux+10*cos(userAngle),uy+10*sin(userAngle))
    noStroke()

    stroke(250,200,100)

    strokeWeight(0)

}

function move() {
    if (keyIsDown(LEFT_ARROW)) {
        userAngle-=rotateSpeed
    }
    if (keyIsDown(RIGHT_ARROW)) {
        userAngle+=rotateSpeed
    }
    if (keyIsDown(UP_ARROW)||keyIsDown(DOWN_ARROW)) {
        if (keyIsDown(UP_ARROW)) {
            offuser = {
                x: user.x + (userSpeed * cos(userAngle)),
                y: user.y + (userSpeed * sin(userAngle))
            }
        }
        if (keyIsDown(DOWN_ARROW)) {
            offuser = {
                x: user.x - (userSpeed * cos(userAngle)),
                y: user.y - (userSpeed * sin(userAngle))
            }
        }
        if (mmap[Math.trunc((user.y+0.5))][Math.trunc((offuser.x+0.5))]) {
            offuser = {x:user.x,y:offuser.y}
        }
        if (mmap[Math.trunc((offuser.y+0.5))][Math.trunc((user.x+0.5))]) {
            offuser = {y:user.y,x:offuser.x}
        }
        user = offuser
    }
}

function brazenhamAlgorithm(start,end) {
    var target = {...start}
    var viaX
    var viaY
    var tgA = Math.abs(start.y - end.y) / Math.abs(start.x - end.x)

    if (start.x <= end.x) {
        if (start.y <= end.y) {
            while (Math.abs(start.x-target.x) <= Math.abs(start.x-end.x) && Math.abs(start.y-target.y) <= Math.abs(start.y-end.y)) {
                viaX = {x:Math.trunc(target.x+1)}
                viaY = {y:Math.trunc(target.y+1)}

                viaX.y = target.y + ((viaX.x-target.x) * tgA)
                viaY.x = target.x + ((viaY.y-target.y) / tgA)

                if (Math.abs(viaX.x-target.x) + Math.abs(viaX.y-target.y)<= Math.abs(viaY.x-target.x)+Math.abs(viaY.y-target.y)) {
                    target = viaX
                } else {
                    target = viaY
                }
                if (mmap[Math.trunc(target.y)][Math.trunc(target.x)]) {
                    return target
                }
            }
            return end
        } else {

            while (Math.abs(start.x-target.x) <= Math.abs(start.x-end.x) && Math.abs(start.y-target.y) <= Math.abs(start.y-end.y)) {
                viaX = {x:Math.trunc(target.x+1)}
                if(Math.trunc(target.y)===target.y) {
                    viaY = {y:target.y-1}
                }
                else {
                    viaY = {y:Math.trunc(target.y)}
                }

                viaX.y = target.y - ((viaX.x-target.x) * tgA)
                viaY.x = target.x + ((target.y-viaY.y) / tgA)


                if (Math.abs(viaX.x-target.x) + Math.abs(viaX.y-target.y)<= Math.abs(viaY.x-target.x)+Math.abs(viaY.y-target.y)) {
                    target = viaX
                    if (mmap[Math.trunc(target.y)][Math.trunc(target.x)]) {
                        return target
                    }
                } else {
                    target = viaY
                    if (mmap[Math.trunc(target.y-1)][Math.trunc(target.x)]) {
                        return target
                    }
                }
            }

            return end
        }
    } else {
        if (start.y <= end.y) {

            while (Math.abs(start.x-target.x) <= Math.abs(start.x-end.x) && Math.abs(start.y-target.y) <= Math.abs(start.y-end.y)) {
                if(Math.trunc(target.x)===target.x) {
                    viaX = {x:target.x-1}
                }
                else {
                    viaX = {x:Math.trunc(target.x)}
                }
                viaY = {y:Math.trunc(target.y+1)}


                viaX.y = target.y + ((target.x-viaX.x) * tgA)
                viaY.x = target.x - ((viaY.y-target.y) / tgA)

                if (Math.abs(viaX.x-target.x) + Math.abs(viaX.y-target.y)<= Math.abs(viaY.x-target.x)+Math.abs(viaY.y-target.y)) {
                    target = viaX
                    if (mmap[Math.trunc(target.y)][Math.trunc(target.x-1)]) {
                        return target
                    }
                } else {
                    target = viaY
                    if (mmap[Math.trunc(target.y)][Math.trunc(target.x)]) {
                        return target
                    }
                }
            }
            return end
        } else {
            while (Math.abs(start.x-target.x) <= Math.abs(start.x-end.x) && Math.abs(start.y-target.y) <= Math.abs(start.y-end.y)) {
                if(Math.trunc(target.x)===target.x) {
                    viaX = {x:target.x-1}
                }
                else {
                    viaX = {x:Math.trunc(target.x)}
                }

                if(Math.trunc(target.y)===target.y) {
                    viaY = {y:target.y-1}
                }
                else {
                    viaY = {y:Math.trunc(target.y)}
                }


                viaX.y = target.y - ((target.x-viaX.x) * tgA)
                viaY.x = target.x - ((target.y-viaY.y) / tgA)

                if (Math.abs(viaX.x-target.x) + Math.abs(viaX.y-target.y)<= Math.abs(viaY.x-target.x)+Math.abs(viaY.y-target.y)) {
                    target = viaX
                    if (mmap[Math.trunc(target.y)][Math.trunc(target.x-1)]) {
                        return target
                    }
                } else {
                    target = viaY
                    if (mmap[Math.trunc(target.y-1)][Math.trunc(target.x)]) {
                        return target
                    }
                }
            }
            return end
        }
    }
}

function render() {
    stroke(250,200,100)
    strokeWeight(1)
    for (var i = 0; i<screenResolution; i++) {
        b = brazenhamAlgorithm(
            {x:user.x+0.5, y:user.y+0.5},
            {
                x:user.x+0.5 + lookLength*cos(userAngle+(i*viewingAngle/screenResolution)-(viewingAngle/2)),
                y:user.y+0.5 +lookLength*sin(userAngle+(i*viewingAngle/screenResolution)-(viewingAngle/2))})

        defX = Math.abs(b.x-user.x)
        defY = Math.abs(b.y-user.y)

        stroke(250,200,100)
        strokeWeight(1)
        line(user.x*5+2.5 ,user.y*5+2.5, b.x*5, b.y*5)

        strokeWeight(0)
        beamLength = sqrt(sq(defX)+sq(defY))
        l =  height * atan(2) /  beamLength
        fill(map(beamLength,0,lookLength,255,0))
        rect(
            (i*width/screenResolution),
            (height-l)/2-20,
            width/screenResolution,
            l
        )
    }
    strokeWeight(0)
}

const drawBottomPanel = () => {
    fill(0)
    rect(0,450,width,height)
    fill(250)
    text('x:'+user.x,10,465)
    text('y:'+user.y,10,475)
    text('angle: '+userAngle,320,465)
    fps = frameRate();
    text('fps: '+fps, 320, 475);
}

function draw() {
    //back
    background(0)
    // background(200,200,255);
    fill(100,50,50)
    rect(0,600/2,width,height/2)

    // log
    move()

    //interface
    render()
    drawMap()
    drawBottomPanel()
}