var cube = [
    [-50,-50,-50,50],
    [-50,50,-50,50],
    [50,-50,-50,50],
    [50,50,-50,50],
    [-50,-50,50,50],
    [-50,50,50,50],
    [50,-50,50,50],
    [50,50,50,50],


    [-50,-50,-50,-50],
    [-50,50,-50,-50],
    [50,-50,-50,-50],
    [50,50,-50,-50],
    [-50,-50,50,-50],
    [-50,50,50,-50],
    [50,-50,50,-50],
    [50,50,50,-50],

]

var angleX = 0

var rotX = (angle) => [
    [1, 0, 0,0],
    [0, 1, 0,0],
    [0, 0, cos(angle), -sin(angle)],
    [0, 0, sin(angle), cos(angle)]
]

var angleY = 0

var rotY = (angle) => [
    [1, 0, 0, 0],
    [0, cos(angle), 0, sin(angle)],
    [0, 0, 1, 0],
    [-sin(angle) , 0, cos(angle),1]
]

var angleZ = 0

var rotZ = (angle) => [
    [cos(angle), 0, sin(angle), 0],
    [0, 1, 0, 0],
    [-sin(angle), 0, cos(angle),0],
    [0, 0, 0, 1]
]


var angleW = 0

var rotW = (angle) => [
    [cos(angle),  sin(angle), 0, 0],
    [-sin(angle),  cos(angle), 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1]
]

var m2 = [
    [3,2],
    [4,5],
    [6,1],
    [3,2],
    [4,5],
    [6,1],
]


function matmul(m1,m2) {
    var colsA = m1[0].length
    var rowsA = m1.length

    var colsB = m2[0].length
    var rowsB = m2.length

    if (colsA !== rowsB) {
        return null
    }

    var c = []

    for (var i = 0; i < rowsA; i++) {
        c[i] = []
        for (var j = 0; j < colsB; j++) {
            c[i][j] = 0
            for (var k = 0; k< colsA; k++) {
                c[i][j] += m1[i][k] * m2[k][j]
            }
        }
    }

    return c
}

var cube2D = []


function setup() {
    createCanvas(400, 400);
}

function draw() {
    background(0);
    translate(width/2, height/2)

    fill(0,250,0)
    stroke(0,50,0)
    strokeWeight(5)

    var rotXYZW = matmul(matmul(rotZ(angleZ),rotY(angleY)),matmul(rotX(angleZ),rotY(angleZ)))

    cube.forEach((p,i)=>{
        var c = matmul(rotXYZW,[[p[0,0]],[p[0,1]],[p[0,2]],[p[0,3]]])
        cube2D[i]=[c[0][0],c[1][0]]

        for(var j =i-1; j>=0; j--) {
            if(
                (cube[i][0]===cube[j][0] && cube[i][1]===cube[j][1] && cube[i][2]===cube[j][2]) ||
                (cube[i][0]===cube[j][0] && cube[i][1]===cube[j][1] && cube[i][3]===cube[j][3]) ||

                (cube[i][0]===cube[j][0] && cube[i][2]===cube[j][2] && cube[i][3]===cube[j][3]) ||
                (cube[i][1]===cube[j][1] && cube[i][2]===cube[j][2] && cube[i][3]===cube[j][3])
            )
            {
                line(cube2D[i][0],cube2D[i][1],cube2D[j][0],cube2D[j][1])
            }
        }
        // ellipse(cube2D[i][0],cube2D[i][1],10,10)

    })
    cube2D.forEach(p=>{
        ellipse(p[0],p[1],10,10)
    })

    angleX+=0.01
    angleY+=0.01
    angleZ+=0.01
    angleW+=0.01
    // noLoop()
}
