var r = 20;
var angle = 0

var cheeseX
var cheeseY

// var x
// var y

var mx = 0
var my = 0

var maxSpeed = 2

var snake = []
var sizeArr = [15,25,40,40,20,18,16,14,12,10,10]
var colorArr = [
    [255, 186, 181],
    [166, 158, 149],
    [166, 158, 149],
    [166, 158, 149],
    [255, 186, 181],
    [255, 186, 181],
    [255, 186, 181],
    [255, 186, 181],
    [255, 186, 181],
    [255, 186, 181],
    [255, 186, 181],

]

var limbsArr = [
    false,
    true,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false
]

// var sizeArr = [20,25,30,20,30,40,40,35,30,25,20,15,10]


class Link {
    constructor(x,y,goalX,goalY,i,size, thereAreLimbs) {
        this.x = x;
        this.y = y;

        this.size = size

        this.i = i;

        this.a; // катет 1
        this.b; // гипотенуза
        this.c; // катет 2

        this.βcos; // cos угола между 0 и новой точкой
        this.βsin; // sin угола между 0 и новой точкой

        this.mx = goalX;
        this.my = goalY;

        this.thereAreLimbs = thereAreLimbs;

        if (this.thereAreLimbs ) {
            this.leftLimb=createVector(this.x,this.y);
            this.rightLimb=createVector(this.x,this.y);

            this.leftLimbTarget=createVector() // цель
            this.rightLimbTarget=createVector();

            this.shoulderLength = 15// плечо
            this.forearmLength = 15// предплечье

            this.startLimbLeft=createVector(this.x,this.y);
            this.startLimbRight=createVector(this.x,this.y);

            this.elbowLeft = createVector()
            this.elbowRight = createVector()

            this.dl = 0 // растояние от плеча до кисти
            this.dr = 0 //

            this.al = 0 // катет между плечом и локтем левый
            this.ar = 0 // катет между плечом и локтем правый

            this.hl = 0 // высота от dl до локтя
            this.hr = 0 // высота от dr до локтя

            this.multiplierForP2L = 0
            this.multiplierForP2R = 0

            this.p2L = createVector()
            this.p2R = createVector()

        }


        this.v = createVector(goalX-this.x,goalY-this.y) // цель



    }
    updateFirstLink() {
        if (Math.abs(this.mx-this.x)<maxSpeed && Math.abs(this.my-this.y)<maxSpeed) {
            // в зоне мышки
            cheeseX = random(600)
            cheeseY = random(600)
            this.newGoal(cheeseX,cheeseY)
        } else {

            this.a = this.v.x
            this.c = this.v.y

            this.moveFunc()

        }
    }

    updateFollowingLink() {

        if (sq(snake[this.i-1].x - this.x)+sq(snake[this.i-1].y - this.y) > r*r) {
            // не в окружности
            this.a = snake[this.i-1].x-this.x
            this.c = snake[this.i-1].y-this.y
            this.moveFunc()
        }

        if (this.thereAreLimbs) {
            this.limbsUpdate()
            this.limbsDisplay()
        }
    }

    moveFunc() {

        this.b = sqrt(sq(this.a)+sq(this.c))
        this.βcos = (sq(this.a)+sq(this.b)-sq(this.c)) / (2 * this.a * this.b)

        this.βsin = sqrt(1-sq(this.βcos))

        if (this.c<0) {
            this.βsin = -this.βsin
        }
        this.x = maxSpeed*this.βcos+this.x
        this.y = maxSpeed*this.βsin+this.y

    }


    display(){
        fill(colorArr[this.i])
        ellipse(this.x,this.y,this.size,this.size)
    }

    newGoal(mx,my) {
        this.mx = mx;
        this.my = my;


        this.v.x = mx-this.x;
        this.v.y = my-this.y;
    }
    limbsUpdate(){
        this.leftLimbTarget.x = r*this.βsin+this.x+this.βcos*r
        this.leftLimbTarget.y = r*-this.βcos+this.y+this.βsin*r

        this.rightLimbTarget.x = r*-this.βsin+this.x+this.βcos*r
        this.rightLimbTarget.y = r*this.βcos+this.y+this.βsin*r

        this.startLimbLeft.x=(this.size/2)*this.βsin+this.x // начальные координаты плеча
        this.startLimbLeft.y=(this.size/2)*-this.βcos+this.y

        this.startLimbRight.x=(this.size/2)*-this.βsin+this.x
        this.startLimbRight.y=(this.size/2)*this.βcos+this.y

        // (x - x0)^2 + (y - y0)^2 <= R^2



        if (sq(this.leftLimb.x - this.leftLimbTarget.x) + sq(this.leftLimb.y - this.leftLimbTarget.y) > r*r*2){
            this.leftLimb.x = this.leftLimbTarget.x
            this.leftLimb.y = this.leftLimbTarget.y
            // console.log(1)


        }

        if (sq(this.rightLimb.x - this.rightLimbTarget.x) + sq(this.rightLimb.y - this.rightLimbTarget.y) > r*r*2){
            this.rightLimb.x = this.rightLimbTarget.x
            this.rightLimb.y = this.rightLimbTarget.y


        }

        this.dl = sqrt(sq(this.startLimbLeft.x-this.leftLimb.x) + sq(this.startLimbLeft.y-this.leftLimb.y)) // растояние от плеча до кисти через пифагора

        this.dr = sqrt(sq(this.startLimbRight.x-this.rightLimb.x) + sq(this.startLimbRight.y-this.rightLimb.y)) // растояние от плеча до кисти через пифагора
        // console.log(this.rightLimb.x)
        this.al = (sq(this.shoulderLength)-sq(this.forearmLength)+sq(this.dl)) / (2*this.dl)
        this.ar = (sq(this.shoulderLength)-sq(this.forearmLength)+sq(this.dr)) / (2*this.dr)

        // console.log(this.dl)
        // console.log(this.al)

        this.hl = sqrt(sq(this.shoulderLength)-sq(this.al))
        this.hr = sqrt(sq(this.shoulderLength)-sq(this.ar))


        this.multiplierForP2L = this.al / this.dl
        this.multiplierForP2R = this.ar / this.dr

        // noLoop()
        this.p2L.x = this.startLimbLeft.x + ((this.startLimbLeft.x-this.leftLimb.x)*this.multiplierForP2L)

        this.p2L.y = this.startLimbLeft.y + ((this.startLimbLeft.y-this.leftLimb.y)*this.multiplierForP2L)

        this.p2R.x = this.startLimbRight.x + ((this.startLimbRight.x-this.rightLimb.x)*this.multiplierForP2R)

        this.p2R.y = this.startLimbRight.y + ((this.startLimbRight.y-this.rightLimb.y)*this.multiplierForP2R)

        // console.log(this.p2L.x,this.p2L.y)

        this.elbowLeft.x =  this.p2L.x + this.hl *(this.leftLimb.y - this.startLimbLeft.y ) / this.dl
        this.elbowLeft.y =  this.p2L.y - this.hl *(this.leftLimb.x - this.startLimbLeft.x ) / this.dl

        this.elbowRight.x =  this.p2R.x - this.hr *(this.rightLimb.y - this.startLimbRight.y ) / this.dr
        this.elbowRight.y =  this.p2R.y + this.hr *(this.rightLimb.x - this.startLimbRight.x ) / this.dr

//       console.log(this.elbowLeft.x,this.elbowLeft.y)
//     noLoop()

//       ellipse(this.leftLimbTarget.x,this.leftLimbTarget.y,10,10)
//       ellipse(this.rightLimbTarget.x,this.rightLimbTarget.y,10,10)
    }
    limbsDisplay(){
        fill(100)


        strokeWeight(2);


        // ellipse(this.startLimbLeft.x,this.startLimbLeft.y,10,10)
        // ellipse(this.startLimbRight.x,this.startLimbRight.y,10,10)

        // ellipse((r/2)*-this.βsin+this.x,(r/2)*this.βcos+this.y,10,10) // начало плеча

        // ellipse((r/2)*this.βsin+this.x,(r/2)*-this.βcos+this.y,10,10)
        // ellipse((r/2)*-this.βsin+this.x,(r/2)*this.βcos+this.y,10,10) // по бокам

        // ellipse(this.leftLimb.x,this.leftLimb.y,10,10)
        // ellipse(this.rightLimb.x,this.rightLimb.y,10,10) // перемешающийся рывками кисть

//       fill(0)



        line(this.startLimbLeft.x,this.startLimbLeft.y,this.elbowLeft.x,this.elbowLeft.y)
        line(this.elbowLeft.x,this.elbowLeft.y,this.leftLimb.x,this.leftLimb.y)

        line(this.startLimbRight.x,this.startLimbRight.y,this.elbowRight.x,this.elbowRight.y)
        line(this.elbowRight.x,this.elbowRight.y,this.rightLimb.x,this.rightLimb.y)

        // ellipse(this.leftLimbTarget.x,this.leftLimbTarget.y,10,10)
        // ellipse(this.rightLimbTarget.x,this.rightLimbTarget.y,10,10) // статичный таргет

    }
    calculateCosineAndSine() {
        this.a = snake[this.i-1].x-this.x
        this.c = snake[this.i-1].y-this.y
        this.moveFunc()
    }
}


// function mouseClicked() {
//   mx = mouseX
//   my = mouseY
//   snake[0].newGoal(mouseX,mouseY)
// }

function setup() {
    createCanvas(600, 600);

    cheeseX = random(600)
    cheeseY = random(600)

    snake[0] = new Link(200,200,cheeseX,cheeseY,0,sizeArr[0])




    for (var i=1; i<sizeArr.length; i++) {
        snake[i] = new Link(200-i*r/2,200-i*r/2,snake[i-1].x,snake[i-1].y,i,sizeArr[i],limbsArr[i])
    }
    for (var i=1; i<sizeArr.length; i++) {
        snake[i].calculateCosineAndSine()
    }

}

function draw() {
    background(125, 130, 107);
    fill(237, 219, 85)
    ellipse(cheeseX,cheeseY,25,25)
    fill(194, 180, 76)
    ellipse(cheeseX+5,cheeseY+5,5,5)
    ellipse(cheeseX-5,cheeseY-2,7,7)

    snake[0].updateFirstLink()
    snake[0].display()

    for (var i = 1 ; i<sizeArr.length;i++) {
        snake[i].updateFollowingLink()
        snake[i].display()
    }
    // noLoop()
}
