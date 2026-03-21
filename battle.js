let battleMsg = "";

//------------------battle setting-----------------
let playerturn=true;

let battleplayer=null;
let battlemonster=null;

function battle(monster)
{
    blockmove = true;
    playerturn = true;
    battleMsg = `遇到了 ${monster.type}!`;
    battleplayer=     //set player info
    {
        hp:player.hp,
        maxHp:player.maxHp,
        protect:false,
        inventory: {
            sword: player.inventory.sword,
            potion: player.inventory.potion
        }

    };
    let monsterBaseHp = Math.floor((monster.lvGain * 50) + Math.random() * 20);
    battlemonster=
    {
        name:monster.type,
        hp:  monsterBaseHp,
        maxHp:monsterBaseHp,
        damage:Math.floor(monster.lvGain*7+Math.random()*5),
        goldMin: monster.goldMin,
        goldMax: monster.goldMax,
        lvGain: monster.lvGain

    }
    drawbattle();
}
function drawbattle()
{
    ctx.fillStyle="#000000aa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // ^background of battle
    ctx.fillStyle="white";
    ctx.font="20px sans-serif";
    ctx.fillText(`玩家 HP: ${Math.floor(battleplayer.hp)}/${battleplayer.maxHp}`, 50, 50);
    ctx.fillText(`寶劍: ${player.inventory.sword}`, 50, 80);
    ctx.fillText(`治療藥水: ${player.inventory.potion}`, 50, 110);
    //show Player HP and bag
    ctx.fillText(`${battlemonster.name} HP: ${Math.floor(battlemonster.hp)}/${battlemonster.maxHp}`, 400, 50);
    //show Monster HP to right

    //戰鬥訊息player 看的
    ctx.fillStyle="yellow";
    ctx.fillText(battleMsg, 50, 180);


    if(playerturn)
    {
        ctx.fillText("選擇動作：A 普攻  S 寶劍  D 治療藥水", 50, 220);
    }
}

function playerAction(action)
{
    if(!playerturn)
    {
        return;
    }
    let actionDone = false;
    if(action==="A")//普攻
    {
        let dmg=Math.floor(Math.random()*5+10);
        battlemonster.hp-=dmg;
        battleMsg=`你對 ${battlemonster.name} 普攻造成 ${dmg} 傷害`;
        actionDone=true;
    }
    else if (action==="S")//寶劍
    {
        if(player.inventory.sword>0)
        {
            player.inventory.sword--;
            let dmg=Math.floor(Math.random()*5+10)+15;
            battlemonster.hp-=dmg;
            battleMsg=(`你使用寶劍對 ${battlemonster.name} 造成 ${dmg} 傷害`);
            actionDone = true;
        }
        else
        {
            battleMsg=("你沒有寶劍，無法使用！");
            drawbattle();
            
        }
    
    }
    else if(action==="D")
    {
        if(player.inventory.potion>0)
        {
            player.inventory.potion--;
            let heal=60;
            battleplayer.hp = Math.min(battleplayer.hp + heal, battleplayer.maxHp);// avoid too many HP
            battleMsg=(`你使用治療藥水，回復 ${heal} HP`);
            actionDone = true;
        }
        else
        {
            battleMsg=("你沒有治療藥水，無法使用！");
            drawbattle();
            return;
        }
    }
    drawbattle();
    if(!actionDone)
    {
        drawbattle();
        return;
    }
    drawbattle();
    playerturn = false;

    if(battlemonster.hp <= 0) 
    {
        battleMsg=(`${battlemonster.name} 被打倒了！`);
        endbattle(true);
        
    }
    else
    {
        setTimeout(monsterAction, 500);
    }

}

function monsterAction()
{
    let dmg=battlemonster.damage;
    battleplayer.hp-=dmg;
    battleMsg=(`${battlemonster.name} 攻擊你，造成 ${dmg} 傷害`);
    playerturn = true;
    drawbattle();
    if(battleplayer.hp <= 0)
    {
        setTimeout(() => {
            alert("你被打倒了！金幣歸零並回到王都...");
            endbattle(false);
        }, 500);
        return;
    }
}

//-------------endBattle

function endbattle(playerwon)
{
    if(!playerwon)
    {
        player.hp = player.maxHp;
        player.gold = 0;
        player.lv = 1;
        player.inventory.sword = 0;
        player.inventory.potion = 0;
        scene = "王都";
        player.x = 730;
        player.y = 355;
    }
    else
    {
        let rewardGold = Math.floor(Math.random() * (battlemonster.goldMax - battlemonster.goldMin + 1)) + battlemonster.goldMin;
        player.hp = Math.min(battleplayer.hp + 10,player.maxHp);
        player.lv+=battlemonster.lvGain;
        player.gold+=rewardGold;
        player.maxHp += 10; 
        
        alert(`戰鬥勝利！獲得 ${rewardGold} 金幣，等級提升為 ${player.lv}`);
        saveGame();
    }
    drawBackground();
    drawPlayer();
    blockmove=false;
    battleplayer=null;
    battlemonster=null;
    drawBackground();
}


// listen player action
function handleKey(e)
{
    if (typeof isStorytelling !== "undefined" && isStorytelling) return;
    if(!playerturn)
    {
        return;
    }
    if(!blockmove)
    {
        return;
    }
    if(["a","A","s","S","d","D"].includes(e.key)) 
    {
        playerAction(e.key.toUpperCase());
    }
}
window.addEventListener("keydown",handleKey);
