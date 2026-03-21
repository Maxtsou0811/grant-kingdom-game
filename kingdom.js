const canvas=document.getElementById("game");//抓遊戲畫布
const ctx=canvas.getContext("2d");// acess to pen
let scene="王都";//first place
let forestTrees=[];
const monster=[];
let blockmove = true;
let showstore=false;
let Storytelling=true;
let currentStoryIndex=0;
let beachItems = []; // 儲存沙灘上的垃圾 (木頭、瓶子)
let missionActive = false;
let littleCrab={ x: 0, y: 0, speed: 0, active: false };
let momCrab = { x: 0, y: 0, active: false };
let quizActive = false;
let currentQuestion = null;

const quizPool = [
    { q: "格蘭特王國由幾顆星球組成？", options: ["1. 七顆", "2. 八顆", "3. 九顆"], a: 3 },
    { q: "哪位君主引領著王國走向和平？", options: ["1. 光與影", "2. 火與水", "3. 風與雷"], a: 1 },
    { q: "王國一顆星球有多少人民？", options: ["1. 10M", "2. 1M", "3. 5M"], a: 1 },
    { q: "王國律法中最重要的原則", options: ["1. 忠誠", "2. 公平", "3. 勇氣"], a: 2 },
    { q: "王國律法中，勇氣的象徵是什麼？", options: ["1. 光羽花", "2. 老虎", "3. 弓箭"], a: 3 }
];
const storyLines = 
[
    "歷經無數災厄之後，格蘭特王國終於迎來短暫的和平。",
    "由九顆星球組成的國度，在光君主與影君主的引領下，正逐步回到正軌。",
    "然而，在寧靜的星海背後，一股隱匿於暗處的勢力悄然出手，王國再次受到威脅。",
    "這是一段關於勇氣與守護的故事。",
    "你的選擇，將決定整個世界的命運。"
]
const monsterList=
[
    {type: "魔物", size: 20, lvGain: 1, goldMin: 1, goldMax: 50},
    {type: "魔王", size: 35, lvGain: 2, goldMin: 51, goldMax: 100},
    {type: "雙牙龍", size: 50, lvGain: 3, goldMin: 101, goldMax: 150}

]

const hallNPCs=[
    { name: "木精靈", icon: "🌲", msg: "沙灘上堆滿了空瓶...你能幫我清理嗎？", type: "beach" },
    { name: "小透", icon: "🦀", msg: "嘿！看到那隻努力的小螃蟹了嗎？牠需要加油！", type: "beach" },
    { name: "典律官", icon: "⚖️", msg: "智慧才是指引。準備好回答王國律法了嗎？", type: "quiz" },
];
let showHall = false;       // 是否顯示議廳內部
let currentNPC = null;      // 當前抽到的 NPC
spawnMonsters();

initforest();






//-------------------------------player------------------------


const player= //character package
{
    x:730,
    y:355,
    size:40,
    speed:5,
    maxHp:100,
    hp:100,
    lv:1,
    gold:0,
    name:"未知君主",
    type:"未選擇",
    color: "blue",
    inventory:
    {
        sword:0,
        potion:0
    }

};
const keys={};//empty box
window.addEventListener("keydown",(e)=>{keys[e.key]=true;});
//window.addEventListener: listen to action  
//Keydown:press keyboard
//e.key:down arrow
window.addEventListener("keyup",(e)=>{keys[e.key]=false;});

function drawPlayerStats()
{
    const x=canvas.width-150;
    const y=40;// top right
    ctx.fillStyle = "rgba(0,0,0,0.5)";// tansparant black space
    ctx.fillRect(x,y,140,80);
    
    ctx.fillStyle="darkred";
    ctx.fillRect(x + 10, y + 10, 120, 10);//blood line

    ctx.fillStyle="red";// change length of blood line
    const hpRatio = Math.max(0, player.hp / player.maxHp);
    const hpWidth = hpRatio * 120;
    ctx.fillRect(x + 10, y + 10, hpWidth, 10);

    ctx.fillStyle = "white";
    ctx.font = "14px sans-serif";
    ctx.fillText(`HP: ${Math.floor(player.hp)}/${player.maxHp}`, x + 10, y + 35);
    ctx.fillText(`LV: ${player.lv}`, x + 10, y + 55);
    ctx.fillText(`Gold: ${player.gold}`, x + 10, y + 75);

}

function drawPlayer()
{
    ctx.fillStyle=player.color;//character color
    ctx.fillRect(player.x,player.y,player.size,player.size);//Draw Rectangle
}


function updatePlayer()
{
    if(blockmove)return;
    if(keys["ArrowUp"])player.y-=player.speed;//when press up arrow, y decrease(Jump)
    if(keys["ArrowDown"])player.y+=player.speed;//when press down arrow, y increase(down)
    if(keys["ArrowLeft"])player.x-=player.speed;
    if(keys["ArrowRight"])player.x+=player.speed;


    


    if(player.x+player.size>canvas.width)//player go to right and out of screen go to forest
    {
        player.x=5; 
        scene="森林"    
        initforest();
        spawnMonsters();
    }
    if(player.x<0)  //player go to left player go to right and out of screen go to home
    {
        player.x = canvas.width - player.size - 5;
        scene="王都"
    }

    // A. 從王都進入沙灘 (往下走)
    if (scene === "王都" && player.y + player.size > canvas.height) 
    {
        scene = "沙灘";
        player.y = 10; // 讓玩家出現在沙灘的地圖頂部
        if(!missionActive&&beachItems.length === 0) // 如果垃圾被撿光了就重新生成
        {
            initBeachItems("🐚");
        }
    }

    // B. 從沙灘回到王都 (往上走)
    else if (scene === "沙灘" && player.y < 0) 
    {
    scene = "王都";
    player.y = canvas.height - player.size - 10; // 讓玩家回到王都的地圖底部
    }
    else 
    {
        if(player.y < 0) player.y = 0; // 擋住上方
        if(player.y + player.size > canvas.height) player.y = canvas.height - player.size; // 擋住下方
    }

}











//--------------------------background----------------------

function drawBackground()
{
    if(scene==="王都")//fill 皇宮 as light green
    {
        ctx.fillStyle = "#A67C52";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#808080"; // 石頭灰色
        let roadWidth = 125;//width of road
        ctx.fillRect(canvas.width / 2 - roadWidth / 2, 0, roadWidth, canvas.height);
        ctx.fillRect(0, canvas.height / 2 - roadWidth / 2, canvas.width, roadWidth);

        
        drawNameHouse(200, 150, "blue", "靜源殿");
        
        drawNameHouse(1100, 150, "red", "武器鍛造屋");
        
        drawNameHouse(200, 550, "green", "星穹議廳");
        
        drawNameHouse(1100, 550, "purple", "宙王殿");
    



        //宙王殿
        const atZhouWang = player.x > 1050 && player.x < 1250 && player.y > 500 && player.y < 700;//偵測靠近
    
        if (atZhouWang) 
        {
            // 1. 畫出半透明的名錄背景板
            ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
            ctx.strokeStyle = "#ffd700"; // 金色邊框
            ctx.lineWidth = 3;
            ctx.fillRect(1000, 420, 400, 270); 
            ctx.strokeRect(1000, 420, 400, 270);
        
            // 2. 顯示清單資訊
            ctx.fillStyle = "#ffd700";
            ctx.font = "bold 24px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("── 宙王殿：君主名錄 ──", 1200, 465);
        
            ctx.fillStyle = "white";
            ctx.font = "18px sans-serif";
            ctx.textAlign = "left";
            let textX = 1030;
            ctx.fillText(`👑 君主名號：${player.name}`, textX, 510);
            ctx.fillText(`💠 所屬陣營：${player.type}`, textX, 545);
            ctx.fillText(`📈 當前等級:LV ${player.lv}`, textX, 580);
            ctx.fillText(`💰 國庫資產：${player.gold} Gold`, textX, 615);
            ctx.fillText(`🧂藥水數量：${player.inventory.potion} potion`, textX, 645);
            ctx.fillText(`⚔️寶劍數量：${player.inventory.sword} sword`, textX, 675);

            ctx.textAlign = "start"; // 恢復畫筆預設
        }

        //靜源殿
        const atJingYuan=player.x > 150 && player.x < 350 && player.y > 100 && player.y < 300;
        if(atJingYuan&&scene==="王都"&&!showstore)
        {
            ctx.fillStyle="rgba(0, 0, 0, 0.7)"//提示框顏色
            ctx.fillRect(player.x - 20, player.y - 40, 100, 30);
            ctx.fillStyle = "#ffd700";                 // 文字顏色設為金色
            ctx.font = "bold 14px sans-serif";
            ctx.fillText("按 B 進入商店", player.x - 10, player.y - 20);
        }
        const atWeaponShop = player.x > 1050 && player.x < 1250 && player.y > 100 && player.y < 300;
        if (atWeaponShop && !showstore) {
            drawInteractionTip(player.x, player.y, "按 B 進入商店", "pink");
        }
        //星穹
        const atStarryHall = player.x > 150 && player.x < 350 && player.y > 500 && player.y < 700;
        if (atStarryHall && scene === "王都" && !showHall) {
            drawInteractionTip(player.x, player.y, "按 B 進入議廳", "#90ee90");
        }

    }

        

        
    else if(scene==="森林")//fill 森林 as dark green
    {
        drawForest();
    }

    ctx.fillStyle="white";//white words
    ctx.font="16px sans-serif";// words font
    ctx.fillText("場景：" + scene, 10, 20);// type word 
}
function drawInteractionTip(px, py, text, textColor) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(px - 20, py - 40, 110, 30);
    ctx.fillStyle = textColor;
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(text, px - 10, py - 20);
}


//hall

function drawHall()
{
    ctx.fillStyle = "rgba(10, 10, 30, 0.95)"; 
    ctx.fillRect(250, 150, canvas.width - 500, canvas.height - 300);
    ctx.strokeStyle = "#4169e1";
    ctx.lineWidth = 5;
    ctx.strokeRect(250, 150, canvas.width - 500, canvas.height - 300);
    // 2. 標題
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("── ✨ 星穹議廳 ✨ ──", canvas.width / 2, 210);
    // 3. NPC 形象與名字
    ctx.font = "70px sans-serif";
    ctx.fillText(currentNPC.icon, canvas.width / 2, 300);
    
    ctx.fillStyle = "#00ffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(currentNPC.name, canvas.width / 2, 340);

    // 4. 對話台詞
    ctx.fillStyle = "white";
    ctx.font = "18px sans-serif";
    // 簡單處理長文字換行
    ctx.fillText(currentNPC.msg, canvas.width / 2, 385);

    // 5. 按鈕提示
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#4caf50";
    ctx.fillText("按 [Y] 接受任務", canvas.width / 2 - 100, 430);
    ctx.fillStyle = "#ff4d4d";
    ctx.fillText("按 [N] 下次再說", canvas.width / 2 + 100, 430);

    ctx.textAlign = "start"; // 恢復畫筆預設
}

//Store
function drawStore()
{
    blockmove=true;
    ctx.fillStyle="rgba(0, 0, 0, 0.85)";//dark background
    ctx.fillRect(100, 100, canvas.width - 200, canvas.height - 200);
    ctx.strockStyle=(storeType === "potion") ? "#4fc3f7" : "#800000";
    ctx.lineWidth=5;
    ctx.strokeRect(100, 100, canvas.width - 200, canvas.height - 200);
    
    

    // store title
    ctx.fillStyle="white";
    ctx.font="30px sans-serif";
    ctx.textAlign = "center"; // 文字置中

    if(storeType==="potion")
    {
        ctx.fillText("── 靜源殿 藥水屋 ──", canvas.width / 2, 160);
        const itemX=canvas.width/2-50;
        const itemY=250;
        ctx.fillStyle = "#add8e6"; // 藥水液體顏色 (淡淺藍)
        ctx.fillRect(itemX + 15, itemY + 20, 40, 50); // 畫瓶身
        ctx.fillStyle = "#e0f7fa"; // 瓶頸顏色
        ctx.fillRect(itemX + 25, itemY, 20, 20);      // 畫瓶頸
        drawStoreInfo("初級治療藥水", "效果: 回復 60 HP", "價格: 30 Gold")
    
    }
    else
    {
        ctx.fillText("── 武器鍛造屋 ──", canvas.width / 2, 160);

        //draw sword
        let sx = canvas.width / 2 - 25; let sy = 220;
        ctx.fillStyle = "#800000"; // 酒紅劍身
        ctx.beginPath();
        ctx.moveTo(sx + 25, sy); ctx.lineTo(sx + 45, sy + 20); ctx.lineTo(sx + 45, sy + 80);
        ctx.lineTo(sx + 5, sy + 80); ctx.lineTo(sx + 5, sy + 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#777777"; // 石頭握把
        ctx.fillRect(sx - 5, sy + 80, 60, 10); ctx.fillRect(sx + 20, sy + 90, 10, 20);
        drawStoreInfo("血岩古刃 (一次性)", "效果: 傷害+15 & 回復10 HP", "價格: 100 Gold");
    }
    
    function drawStoreInfo(name,effect,price)
    {
        ctx.fillStyle = "white"; ctx.font = "20px sans-serif";
        ctx.fillText(name, canvas.width / 2 - 100, 350);
        ctx.fillStyle = (storeType === "potion") ? "#4fc3f7" : "#ff4d4d";
        ctx.fillText(effect, canvas.width / 2 - 100, 380);
        ctx.fillStyle = "#ffd700"; ctx.fillText(price, canvas.width / 2 - 100, 410);
    }


   

    //draw perchase button
    ctx.fillStyle = "#4caf50"; // 按鈕設為綠色
    ctx.fillRect(canvas.width / 2 + 50, 340, 120, 50); // 畫出按鈕矩形
    ctx.fillStyle = "white";
    ctx.fillText("點擊購買", canvas.width / 2 + 110, 373); // 按鈕上的字

    // 離開提示
    ctx.fillStyle = "#aaa";
    ctx.font = "16px sans-serif";
    ctx.fillText("按 ESC 離開商店", canvas.width / 2, 550);
    
    ctx.textAlign = "start"; // 將文字對齊重設回預設值，避免影響後續畫圖
}

let storeType="";
window.addEventListener("keydown",(e)=>
{
    if(Storytelling&&e.key === " ")
    {
        currentStoryIndex++;
        if (currentStoryIndex >= storyLines.length) 
        {
            Storytelling = false;
            document.getElementById("start-menu").style.display = "block";
            if (menu) menu.style.display = "block";
        }
        return;

    }
    keys[e.key]=true;
    
    if(e.key.toLowerCase()==="b")
    {
        const atJingYuan = player.x > 150 && player.x < 350 && player.y > 100 && player.y < 300;
        const atWeaponShop=player.x > 1050 && player.x < 1250 && player.y > 100 && player.y < 300;
        if (atJingYuan && scene === "王都" && !showstore) 
        {
            storeType="potion";
            showstore = true;
            blockmove = true; // 進入商店後禁止移動
            // 清除移動按鍵紀錄，避免角色在背景自動滑行
            Object.keys(keys).forEach(key => keys[key] = false);
        }
        else if (atWeaponShop && scene === "王都" && !showstore) 
        {
            storeType = "sword"; // 進入武器店
            showstore = true;
            blockmove = true;
            Object.keys(keys).forEach(key => keys[key] = false);
        }
    }
    if (e.key === "Escape" && showstore) 
    {
        showstore = false;
        blockmove = false; // 恢復移動
        storeType="";
    }
    if(e.key==="b")
    {
        const atStarryHall = player.x > 150 && player.x < 350 && player.y > 500 && player.y < 700;
        if (atStarryHall && scene === "王都" && !showHall) {
            // 進入時隨機挑選 NPC
            currentNPC = hallNPCs[Math.floor(Math.random() * hallNPCs.length)];
            showHall = true;
            blockmove = true; 
            Object.keys(keys).forEach(key => keys[key] = false); // 停止移動
        }
    }
    if(showHall)
    {
        if (e.key.toLowerCase() === "y") 
        {
            if(currentNPC.name === "木精靈")
            {
                missionActive = "clean_beach"
                initBeachItems("🍾"); // 只生瓶子
            } 

            else if(currentNPC.name==="小透")
            {
                missionActive = "cheer_crab";
                littleCrab = { x: 100, y: canvas.height * 0.85, speed: 0, active: true };
                momCrab = { x: canvas.width - 150, y: canvas.height * 0.82, active: true };
                beachItems = []; // 清空瓶子，專心陪螃蟹
            }
            else if(currentNPC.name === "典律官") 
            {
                alert("⚖️ 典律官：『很好，智慧是君主的基石。接受試煉吧！』");
            quizActive = true;
            currentQuestion = quizPool[Math.floor(Math.random() * quizPool.length)];
            showHall = false;
            blockmove = true;
            }

            alert(`已接受 ${currentNPC.name} 的任務！`);
            // 這裡未來可以加入 scene = "沙灘" 或啟動任務標記
            showHall = false;
            blockmove = false;
        }
        if (e.key.toLowerCase() === "n") 
            {
            showHall = false;
            blockmove = false;
        }
    } 

    if (quizActive) {
        if (e.key === "1" || e.key === "2" || e.key === "3") {
            let playerChoice = parseInt(e.key);
            if (playerChoice === currentQuestion.a) {
                let m=("典律官：『正確！智慧引領你走向光榮。』\n獲得 50 金幣，等級提升 1 LV！");
                finishBeachMission(m)                
            } else {
                alert(`典律官：『哎呀... 你的智慧大概跟沙灘上的空瓶差不多！正確答案是 ${currentQuestion.a}。』\n沒收 10 金幣作為律法教育費。`);
                player.gold = Math.max(0, player.gold - 10);
            }
            quizActive = false;
            blockmove = false;
            currentQuestion = null;
        }
        return; // 防止回答問題時觸發其他按鍵
    }
    
});

canvas.addEventListener("click",(e)=>
{
    if(!showstore)return;
    const rect=canvas.getBoundingClientRect();
    const clickX=e.clientX - rect.left;
    const clickY=e.clientY-rect.top;
    //判斷有沒有按
    const btnX=canvas.width / 2 + 50;
    const btnY=340;
    const btnW=120;
    const btnH=50;
    if (clickX > btnX && clickX < btnX + btnW && clickY > btnY && clickY < btnY + btnH) 
    {
        if(storeType==="potion")
        {
            if (player.gold >= 30) 
            {
                player.gold -= 30;
                player.inventory.potion += 1;
                alert("購買成功！獲得 1 瓶治療藥水。");
                saveGame();
            } else 
            {
            alert("❌金幣不足！你需要 30 金幣。");
            }
        }
        else if(storeType==="sword")
        {
            if(player.gold>=100)
            {
                player.gold-=100;
                player.inventory.sword += 1;
                alert("⚔️ 購買成功！獲得 1 把【血岩古刃】。");
                saveGame();
            }
            else
            {
                alert("❌ 金幣不足！血岩古刃需要 100 金幣。");
            }
        }
    }
});








//---------------------forest------------------

function initforest()
{
    forestTrees=[];
    //left side tree
    for(let i=0;i<6;i++)
    {
        let x=50;
        let y=50+i*80;
        let treeHeight=100+Math.random()*50;
        let treeWidth=30+Math.random()*10;
        forestTrees.push({x,y,treeWidth,treeHeight})
    }
    //right side tree
    for(let i=0;i<6;i++)
    {
        let x=canvas.width-80;
        let y=50+i*80;
        let treeHeight=100+Math.random()*50;
        let treeWidth=30+Math.random()*10;
        forestTrees.push({x,y,treeWidth,treeHeight})
    }

}

function drawForest()
{
    //backgrond
    ctx.fillStyle="#006400";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    //road
    ctx.fillStyle = "#D2B48C";//choose color
    let roadWidth=120;
    let roadCenter = canvas.width / 2;
    ctx.fillRect(roadCenter-roadWidth/2,0, roadWidth, canvas.height);//fill color 

    for(let t of forestTrees)
    {
        ctx.fillStyle="#8B4513";
        ctx.fillRect(t.x, t.y,t.treeWidth,t.treeHeight);

        ctx.fillStyle = "#013220";
        ctx.beginPath();
        let crownOffset=(t.x<canvas.width/2)?20:-20;

        let crownRadius = t.treeWidth * 1.5;           // 樹冠半徑稍小，更自然
        let crownY = t.y - t.treeHeight * 0.6;        // 樹冠高度跟樹幹高度比例更協調
        ctx.arc(
        t.x + t.treeWidth / 2 + crownOffset, crownY, crownRadius, 0, Math.PI * 2);
        ctx.fill();
    }
}




//-----------------monster--------------------

function spawnMonsters()
{
    monster.length=0;// empty array
    const types=["魔物","魔王","雙牙龍"];
    const numMonsters=Math.floor(Math.random()*3)+1;// produce 1-3 monsters

    for(let i=0;i<numMonsters;i++)
    {
        const type=types[Math.floor(Math.random()*types.length)]
        const monsterData=monsterList.find(mon=>mon.type===type)//(mon=>mon.type===type): find the type of your name
        const x=Math.random()*(canvas.width-monsterData.size);     //avoid monster out of screen
        const y=Math.random()*(canvas.height-monsterData.size);
        //monster.push({type:monsterData.type,x,y,size:monsterData.size,lvGain:monsterData.lvGain,goldMax:monsterData.goldMax,goldMin:monsterData.goldMin});
        monster.push({ ...monsterData, x, y });

    }
}

function drawMonsters()
{
    for(let m of monster)
    {
        if(m.type==="魔物") ctx.fillStyle="yellow";
        else if (m.type==="魔王")ctx.fillStyle="orange";
        else ctx.fillStyle="red";

        ctx.fillRect(m.x,m.y,m.size,m.size)//draw out monsters
    }
}

function checkMonsterCollision()
{
    for(let i=0;i<monster.length;i++)
    {
        const m = monster[i];
        

        //Pythagorean theorem determine distance
        if (player.x < m.x + m.size &&
            player.x + player.size > m.x &&
            player.y < m.y + m.size &&
            player.y + player.size > m.y)
        {
            

            for(let key in keys)
            {
                keys[key]=false;
            }
            const fight=confirm(`你遇到一隻${m.type}！要戰鬥嗎？`);
            if(fight)
            {
                const targetMonster = monster.splice(i, 1)[0];
                battle(targetMonster);
                break;
            }
            else 
            {
                if (player.x < m.x) {
                    player.x -= 20; // 往左彈開
                } else {
                    player.x += 20; // 往右彈開
                }
                alert("你避開了戰鬥！");
                break;
            }
        }

    }
}


//------------beach----------------
function drawBeach()
{
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);//sky

    ctx.fillStyle = "#1E90FF";
    ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.3); //深水

    ctx.fillStyle = "#40E0D0";
    ctx.fillRect(0, canvas.height * 0.55, canvas.width, canvas.height * 0.3);//seal

    ctx.fillStyle = "#F0E68C";
    ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.4);//beach

    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    // 隨機抖動模擬浪花
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.lineTo(i, canvas.height * 0.7 + Math.sin(Date.now() * 0.002 + i * 0.1) * 5);
    }
    ctx.stroke();

    ctx.fillStyle = "#555";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("🌊 格蘭特海岸", 20, 40);

}


function drawBeachDecorations()
 {
    //draw pelmtree
    drawPalmTree(200, canvas.height * 0.7);
    drawPalmTree(canvas.width - 250, canvas.height * 0.75);
    //draw unbralla
    // 2. 繪製陽傘
    drawUmbrella(500, canvas.height * 0.8, "#ff4d4d"); 
    drawUmbrella(900, canvas.height * 0.85, "#4da6ff");
    if (missionActive)
    {
        ctx.font = "24px sans-serif";
        beachItems.forEach(item => {
            if (!item.collected) 
                {
                    ctx.fillText(item.type, item.x, item.y);
                }
            });
    }
    

    // 畫一些簡單的貝殼裝飾
    ctx.fillStyle = "#FFF5E1";
    ctx.beginPath();
    ctx.arc(300, 720, 5, 0, Math.PI * 2);
    ctx.arc(600, 750, 7, 0, Math.PI * 2);
    ctx.arc(900, 710, 4, 0, Math.PI * 2);
    ctx.fill();

    // 加個小提示，讓玩家知道這裡是海岸
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.font = "12px sans-serif";
    ctx.fillText("🐚 這裡似乎有些貝殼...", 315, 725);

    //bottle
    if (missionActive === "clean_beach") {
        ctx.font = "24px sans-serif";
        beachItems.forEach(item => {
            if (!item.collected) ctx.fillText(item.type, item.x, item.y);
        });
    }




    // crabs
   
    if (missionActive === "cheer_crab" && littleCrab.active) {
        ctx.font = "40px sans-serif";
        ctx.fillText("🦀", littleCrab.x, littleCrab.y);
        ctx.font = "60px sans-serif";
        ctx.fillText("🦀", momCrab.x, momCrab.y); 
        // 提示文字
        if (littleCrab.speed < 0.2) {
            ctx.fillStyle = "black";
            ctx.font = "bold 16px sans-serif";
            ctx.fillText("按住 [空白鍵] 為牠加油！", littleCrab.x - 40, littleCrab.y - 40);
        }
    }
    if (!missionActive) 
    {
        ctx.font = "20px sans-serif";
        beachItems.forEach(item => 
        {
            if (item.type === "🐚") ctx.fillText(item.type, item.x, item.y);
        });
    }
 }


//questions
function drawQuiz()
{
    if (!quizActive || !currentQuestion) return;
    //background
    ctx.fillStyle = "rgba(0, 0, 40, 0.95)";
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 4;
    ctx.fillRect(300, 200, canvas.width - 600, 300);
    ctx.strokeRect(300, 200, canvas.width - 600, 300);

    //questions
    ctx.fillStyle = "#00ffff";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⚖️ 典律官的智慧試煉", canvas.width / 2, 250);

    ctx.fillStyle = "white";
    ctx.font = "20px sans-serif";
    ctx.fillText(currentQuestion.q, canvas.width / 2, 300);

    //answer
    ctx.font = "18px sans-serif";
    currentQuestion.options.forEach((opt, i) => {
        ctx.fillText(opt, canvas.width / 2, 350 + i * 35);
    });

    ctx.fillStyle = "#888";
    ctx.font = "14px sans-serif";
    ctx.fillText("請按鍵盤上的數字鍵 [1, 2, 3] 回答", canvas.width / 2, 470);
    ctx.textAlign = "start";
}



// --- 椰子樹繪製工具 ---
function drawPalmTree(x, y) {
    // 樹幹
    ctx.fillStyle = "#8B4513"; // 棕色
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 30, y - 70, x - 15, y - 150); // 讓樹幹有點彎曲感
    ctx.lineTo(x + 15, y - 150);
    ctx.quadraticCurveTo(x + 15, y - 70, x + 30, y);
    ctx.fill();

    // 樹葉 (五片綠葉)
    ctx.fillStyle = "#228B22";
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(x - 5, y - 150, 80, 25, (i * Math.PI) / 2.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // 椰子 (三顆小果實)
    ctx.fillStyle = "#5D4037";
    ctx.beginPath();
    ctx.arc(x - 5, y - 95, 6, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 95, 6, 0, Math.PI * 2);
    ctx.arc(x, y - 88, 6, 0, Math.PI * 2);
    ctx.fill();
}
function initBeachItems(itemType) {
    beachItems = [];
    let count = (itemType === "🐚") ? 3 : 8;

    for (let i = 0; i < count; i++) {
        beachItems.push({
            x: Math.random() * (canvas.width - 40) + 20,
            y: canvas.height * 0.75 + Math.random() * (canvas.height * 0.2),
            type: itemType,
            collected: false
        });
    }
}
initBeachItems(); // 遊戲啟動時執行一次

// --- 陽傘繪製工具 ---
function drawUmbrella(x, y, color) {
    // 傘柄
    ctx.strokeStyle = "#CCCCCC";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 100);
    ctx.stroke();

    // 傘面 (半圓形)
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - 100, 75, Math.PI, 0); // 畫一個上半圓
    ctx.fill();

    // 傘面條紋 (讓陽傘更寫實一點)
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 100);
    ctx.lineTo(x, y - 60);
    ctx.moveTo(x, y - 100);
    ctx.lineTo(x - 30, y - 70);
    ctx.moveTo(x, y - 100);
    ctx.lineTo(x + 30, y - 70);
    ctx.stroke();
}




function updateBottleMission() {
    // 只有在任務是清理沙灘時才執行
    if (missionActive !== "clean_beach") return;

    // 1. 碰撞偵測：撿起瓶子
    beachItems.forEach(item => {
        if (!item.collected) {
            let dist = Math.sqrt(Math.pow(player.x - item.x, 2) + Math.pow(player.y - item.y, 2));
            if (dist < 40) { 
                item.collected = true;
            }
        }
    });

    // 2. 結算邏輯：檢查是否撿完
    let remaining = beachItems.filter(i => !i.collected).length;
    
    // 確保陣列不是空的且已經撿完
    if (remaining === 0 && beachItems.length > 0) {
        // 呼叫統一的結算函數
        finishBeachMission("🎉 任務達成！沙灘恢復了往日的潔淨。\n獎勵：等級提升 1 LV，獲得 30 金幣！");
        beachItems = []; // 清空資料夾
    }
}

function updateCrabMission() {
    if (missionActive !== "cheer_crab" || !littleCrab.active) return;

    // 螃蟹移動邏輯
    littleCrab.x += littleCrab.speed;
    littleCrab.speed *= 0.98; // 摩擦力，會越來越慢

    // 玩家加油邏輯：按空白鍵加油
    if (keys[" "]) {
        let dist = Math.sqrt(Math.pow(player.x - littleCrab.x, 2) + Math.pow(player.y - littleCrab.y, 2));
        if (dist < 80) {
            littleCrab.speed = 3.5; // 給牠動力！
        }
    }

    // 檢查是否到達終點（媽媽身邊）
    let distToMom = Math.sqrt(Math.pow(littleCrab.x - momCrab.x, 2) + Math.pow(littleCrab.y - momCrab.y, 2));
    if (distToMom < 60) {
        finishBeachMission("🎉 任務達成！小螃蟹平安回到媽媽身邊了。");
    }
}


function finishBeachMission(msg) {
    missionActive = false;
    littleCrab.active = false;
    momCrab.active = false;
    player.lv += 1;
    player.gold += 30;
    for (let key in keys) keys[key] = false; // 清除按鍵
    setTimeout(() => alert(msg), 10);
}




















//press button
function chooseClass(type)
{
    let nameinput=document.getElementById("player-name").value;
    if(nameinput.trim()==="")
    {
        alert("請輸入名字 ");
        return;
    }
    player.name = nameinput;
    player.type = type;
    
    // 設定對應顏色
    player.color = (type === "光君主") ? "#FFD700" : "#1A1A1A";

    // 關閉選單並開始遊戲
    document.getElementById("start-menu").style.display = "none";
    blockmove = false;
    alert(`歡迎來到格蘭特王國，${player.type} —— ${player.name}!`);

    saveGame();
    
    // 這裡可以呼叫你的存檔函式
    // saveGame();
}
function drawStoryScene()
{
    ctx.fillStyle="black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle="white";
    ctx.font = "24px '微軟正黑體', sans-serif";
    ctx.textAlign = "center";

    let lines=storyLines[currentStoryIndex].split('\n')
    lines.forEach((line, i) => {
        ctx.fillText(line, canvas.width / 2, canvas.height / 2 + (i * 40));
    });
    ctx.fillStyle = "#888";
    ctx.font = "16px sans-serif";
    ctx.fillText("按【空白鍵 Space】繼續故事...", canvas.width / 2, canvas.height - 100);
    ctx.textAlign = "start";
}


























//------------------------------


function gameLoop()//update everytime
{
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if(Storytelling)
    {
        drawStoryScene(); // 故事最優先
    }
    else if(player.type==="未選擇")
    {
        drawBackground();
        
    }
    else if(showHall)
    {
        drawBackground();
        drawPlayer();
        drawHall();
    }
    else if (showstore)
    {
        drawBackground();
        drawPlayer();
        drawStore();
    }
    else if(quizActive)
    {
        drawBackground();
        drawPlayer();
        drawQuiz();
    }
    else if (blockmove && typeof battleplayer !== "undefined" && battleplayer !== null)
    {
        drawbattle();
        
    }
    else
    {
        updatePlayer();
        // --- 核心場景渲染 ---
        if (scene === "王都") {

            drawBackground();
        } else if (scene === "森林") {
            drawForest();
        } else if (scene === "沙灘") {
            drawBeach();
            drawBeachDecorations(); // 我們等下來寫這個裝飾函式
            drawPlayer();
            
            updateBottleMission(); 
            updateCrabMission();
        }
        drawPlayer();
    
    
        if(scene=="森林")
        {
            drawMonsters();
            checkMonsterCollision();
        }
    }
    

    if (player.type !== "未選擇") {
        drawPlayerStats();
    }

    
    requestAnimationFrame(gameLoop);

    if (typeof showSaveTip !== "undefined" && showSaveTip) {
        ctx.fillStyle = "rgba(0, 255, 0, 0.8)"; // 亮綠色
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("💾 系統：進度已儲存...", 20, canvas.height - 20);
    }
}
gameLoop();







