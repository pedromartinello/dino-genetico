const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const POPULATION = 50;
const MUTATION_RATE = 0.1;

let generation = 1;
let speed = 5;

class Dino{

    constructor(brain){
        this.x = 100;
        this.y = 220;

        this.width = 30;
        this.height = 40;

        this.velY = 0;
        this.gravity = 0.8;

        this.alive = true;
        this.score = 0;

        this.brain = brain || {
            w1: Math.random()*2-1,
            w2: Math.random()*2-1,
            w3: Math.random()*2-1
        };
    }

    think(obstacle){

        if(!obstacle) return;

        const distance = obstacle.x - this.x;
        const height = obstacle.height;
        const velocity = speed;

        const output =
            distance*this.brain.w1 +
            height*this.brain.w2 +
            velocity*this.brain.w3;

        if(output < 0){
            this.jump();
        }
    }

    jump(){
        if(this.y >= 220){
            this.velY = -14;
        }
    }

    update(){

        this.score++;

        this.velY += this.gravity;
        this.y += this.velY;

        if(this.y > 220){
            this.y = 220;
            this.velY = 0;
        }
    }

    draw(){
        ctx.fillStyle="green";
        ctx.fillRect(
            this.x,
            this.y,
            this.width,
            this.height
        );
    }
}

class Obstacle{

    constructor(){

        this.width = 20;

        this.height =
            20 + Math.random()*60;

        this.x = WIDTH;
        this.y = 260 - this.height;
    }

    update(){
        this.x -= speed;
    }

    draw(){
        ctx.fillStyle="red";

        ctx.fillRect(
            this.x,
            this.y,
            this.width,
            this.height
        );
    }
}

let dinos = [];
let obstacles = [];

function createPopulation(brains){

    dinos = [];

    for(let i=0;i<POPULATION;i++){

        dinos.push(
            new Dino(
                brains ? brains[i] : null
            )
        );
    }
}

createPopulation();

function getClosestObstacle(dino){

    let closest = null;
    let minDist = Infinity;

    obstacles.forEach(obs=>{

        const dist = obs.x - dino.x;

        if(dist > 0 && dist < minDist){
            minDist = dist;
            closest = obs;
        }
    });

    return closest;
}

function collision(dino, obs){

    return (
        dino.x < obs.x + obs.width &&
        dino.x + dino.width > obs.x &&
        dino.y < obs.y + obs.height &&
        dino.y + dino.height > obs.y
    );
}

function nextGeneration(){

    dinos.sort((a,b)=>
        b.score - a.score
    );

    const elite =
        dinos.slice(0,10);

    const newBrains = [];

    for(let i=0;i<POPULATION;i++){

        const parent =
            elite[
                Math.floor(
                    Math.random()*elite.length
                )
            ];

        const brain = {
            w1: mutate(parent.brain.w1),
            w2: mutate(parent.brain.w2),
            w3: mutate(parent.brain.w3)
        };

        newBrains.push(brain);
    }

    generation++;

    document.getElementById(
        "generation"
    ).innerText = generation;

    speed = 5;

    obstacles = [];

    createPopulation(newBrains);
}

function mutate(value){

    if(Math.random() < MUTATION_RATE){

        value +=
            (Math.random()*2-1)*0.5;
    }

    return value;
}

let spawnTimer = 0;

function update(){

    ctx.clearRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );

    ctx.beginPath();
    ctx.moveTo(0,260);
    ctx.lineTo(WIDTH,260);
    ctx.stroke();

    spawnTimer++;

    if(spawnTimer > 70){

        obstacles.push(
            new Obstacle()
        );

        spawnTimer = 0;
    }

    obstacles.forEach(obs=>{
        obs.update();
        obs.draw();
    });

    obstacles =
        obstacles.filter(
            o=>o.x > -50
        );

    let aliveCount = 0;

    dinos.forEach(dino=>{

        if(!dino.alive) return;

        aliveCount++;

        const closest =
            getClosestObstacle(dino);

        dino.think(closest);

        dino.update();

        dino.draw();

        obstacles.forEach(obs=>{

            if(collision(dino,obs)){
                dino.alive = false;
            }
        });
    });

    document.getElementById(
        "alive"
    ).innerText = aliveCount;

    if(aliveCount === 0){

        nextGeneration();
    }

    speed += 0.0005;

    requestAnimationFrame(update);
}

update();